"use server";

import { revalidatePath, updateTag } from "next/cache";
import sharp, { type Metadata } from "sharp";

import { recordAuditEvent } from "@/lib/audit/log";
import {
  AuthorizationError,
  requirePermission,
} from "@/lib/auth/require-role";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import type { PortfolioFormState } from "@/lib/portfolio/action-state";
import { PORTFOLIO_CACHE_TAG } from "@/lib/portfolio/get-portfolio-items";
import {
  PORTFOLIO_BUCKET,
  PORTFOLIO_IMAGE_MAX_BYTES,
  PORTFOLIO_IMAGE_MAX_DIMENSION,
  PORTFOLIO_IMAGE_MIME_TYPES,
  type PortfolioImageMimeType,
} from "@/lib/portfolio/images";
import {
  portfolioItemIdSchema,
  portfolioItemSchema,
  portfolioVisibilitySchema,
} from "@/lib/portfolio/schemas";
import { createClient } from "@/lib/supabase/server";

const MIGRATION_HINT =
  "Portfolio storage is not set up yet. Apply supabase/migrations/0008_portfolio.sql in the Supabase SQL editor, then try again.";

function isMissingPortfolioSetup(error: {
  code?: string | null;
  message?: string | null;
}): boolean {
  const message = (error.message ?? "").toLowerCase();
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    message.includes("portfolio_items") ||
    message.includes("bucket not found") ||
    message.includes("schema cache")
  );
}

function revalidatePortfolio(): void {
  updateTag(PORTFOLIO_CACHE_TAG);
  revalidatePath("/");
  revalidatePath("/admin/portfolio");
}

export async function uploadPortfolioItem(
  _previousState: PortfolioFormState,
  formData: FormData,
): Promise<PortfolioFormState> {
  let actorId: string;

  try {
    const user = await requirePermission(PERMISSIONS.SERVICES_MANAGE);
    actorId = user.id;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to manage the portfolio.",
      };
    }

    throw error;
  }

  const rawTags = formData
    .getAll("tags")
    .filter((tag): tag is string => typeof tag === "string");

  const parsed = portfolioItemSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category"),
    summary: formData.get("summary"),
    altText: formData.get("altText"),
    tags: Array.from(new Set(rawTags)),
    sortOrder: formData.get("sortOrder"),
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Check the portfolio details and try again.",
    };
  }

  const image = formData.get("image");

  if (!(image instanceof File) || image.size === 0) {
    return {
      status: "error",
      message: "Choose an image file (PNG, JPG or WebP).",
    };
  }

  if (image.size > PORTFOLIO_IMAGE_MAX_BYTES) {
    return {
      status: "error",
      message: "Portfolio images must be 8 MB or smaller.",
    };
  }

  if (!(image.type in PORTFOLIO_IMAGE_MIME_TYPES)) {
    return {
      status: "error",
      message: "Use a PNG, JPG or WebP image.",
    };
  }

  let buffer: Buffer;
  let metadata: Metadata;

  try {
    buffer = Buffer.from(await image.arrayBuffer());
    metadata = await sharp(buffer).metadata();
  } catch {
    return {
      status: "error",
      message: "That file could not be read as an image. Try exporting it again.",
    };
  }

  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;
  const format = metadata.format;

  if (
    !width ||
    !height ||
    width > PORTFOLIO_IMAGE_MAX_DIMENSION ||
    height > PORTFOLIO_IMAGE_MAX_DIMENSION ||
    (format !== "png" && format !== "jpeg" && format !== "webp")
  ) {
    return {
      status: "error",
      message: "Use a PNG, JPG or WebP image up to 12000 px on each side.",
    };
  }

  const contentType: PortfolioImageMimeType =
    format === "png"
      ? "image/png"
      : format === "jpeg"
        ? "image/jpeg"
        : "image/webp";
  const extension = PORTFOLIO_IMAGE_MIME_TYPES[contentType];
  const imagePath = `${crypto.randomUUID()}.${extension}`;

  // User-scoped client: RLS enforces services.manage on storage and table.
  const supabase = await createClient();

  const { error: uploadError } = await supabase.storage
    .from(PORTFOLIO_BUCKET)
    .upload(imagePath, buffer, {
      contentType,
      upsert: false,
      cacheControl: "31536000",
    });

  if (uploadError) {
    if (isMissingPortfolioSetup(uploadError)) {
      return { status: "error", message: MIGRATION_HINT };
    }

    return {
      status: "error",
      message:
        "Could not upload the image. Check that you have portfolio permission and try again.",
    };
  }

  const { data, error: insertError } = await supabase
    .from("portfolio_items")
    .insert({
      title: parsed.data.title,
      category: parsed.data.category,
      summary: parsed.data.summary,
      alt_text: parsed.data.altText,
      image_path: imagePath,
      image_width: width,
      image_height: height,
      tags: parsed.data.tags,
      is_active: parsed.data.isActive,
      sort_order: parsed.data.sortOrder,
    })
    .select("id")
    .maybeSingle();

  if (insertError || !data) {
    // Best-effort cleanup of the uploaded object if the row failed.
    await supabase.storage.from(PORTFOLIO_BUCKET).remove([imagePath]);

    if (insertError && isMissingPortfolioSetup(insertError)) {
      return { status: "error", message: MIGRATION_HINT };
    }

    return {
      status: "error",
      message:
        insertError?.message ||
        "Could not save the portfolio item. Check your permissions and try again.",
    };
  }

  await recordAuditEvent(supabase, {
    actorUserId: actorId,
    action: "portfolio.item_uploaded",
    entityType: "portfolio_item",
    entityId: (data as { id: string }).id,
    metadata: {
      category: parsed.data.category,
      is_active: parsed.data.isActive,
    },
  });

  revalidatePortfolio();

  return {
    status: "success",
    message: "Portfolio item uploaded and published to the homepage.",
  };
}

export async function deletePortfolioItem(
  _previousState: PortfolioFormState,
  formData: FormData,
): Promise<PortfolioFormState> {
  let actorId: string;

  try {
    const user = await requirePermission(PERMISSIONS.SERVICES_MANAGE);
    actorId = user.id;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to manage the portfolio.",
      };
    }

    throw error;
  }

  const parsed = portfolioItemIdSchema.safeParse(formData.get("id"));

  if (!parsed.success) {
    return {
      status: "error",
      message: "Invalid portfolio item.",
    };
  }

  const supabase = await createClient();
  const { data: existing, error: loadError } = await supabase
    .from("portfolio_items")
    .select("id, image_path")
    .eq("id", parsed.data)
    .maybeSingle();

  if (loadError) {
    return {
      status: "error",
      message: isMissingPortfolioSetup(loadError)
        ? MIGRATION_HINT
        : "Could not load the portfolio item.",
    };
  }

  if (!existing) {
    return {
      status: "error",
      message: "Portfolio item not found or you lack permission.",
    };
  }

  const { data: deleted, error: deleteError } = await supabase
    .from("portfolio_items")
    .delete()
    .eq("id", parsed.data)
    .select("id")
    .maybeSingle();

  if (deleteError || !deleted) {
    return {
      status: "error",
      message:
        deleteError?.message ||
        "Could not delete the portfolio item. Check your permissions and try again.",
    };
  }

  const imagePath = (existing as { image_path: string }).image_path;
  const { error: removeError } = await supabase.storage
    .from(PORTFOLIO_BUCKET)
    .remove([imagePath]);

  if (removeError) {
    console.error(
      `Failed to remove portfolio image ${imagePath}: ${removeError.message}`,
    );
  }

  await recordAuditEvent(supabase, {
    actorUserId: actorId,
    action: "portfolio.item_deleted",
    entityType: "portfolio_item",
    entityId: parsed.data,
  });

  revalidatePortfolio();

  return {
    status: "success",
    message: "Portfolio item removed from the homepage.",
  };
}

export async function setPortfolioItemActive(
  _previousState: PortfolioFormState,
  formData: FormData,
): Promise<PortfolioFormState> {
  let actorId: string;

  try {
    const user = await requirePermission(PERMISSIONS.SERVICES_MANAGE);
    actorId = user.id;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to manage the portfolio.",
      };
    }

    throw error;
  }

  const parsed = portfolioVisibilitySchema.safeParse({
    id: formData.get("id"),
    active: formData.get("active") === "true",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Invalid portfolio visibility update.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("portfolio_items")
    .update({ is_active: parsed.data.active })
    .eq("id", parsed.data.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    if (error && isMissingPortfolioSetup(error)) {
      return { status: "error", message: MIGRATION_HINT };
    }

    return {
      status: "error",
      message:
        error?.message ||
        "Could not update the portfolio item. Check your permissions and try again.",
    };
  }

  await recordAuditEvent(supabase, {
    actorUserId: actorId,
    action: "portfolio.item_visibility_changed",
    entityType: "portfolio_item",
    entityId: parsed.data.id,
    metadata: { is_active: parsed.data.active },
  });

  revalidatePortfolio();

  return {
    status: "success",
    message: parsed.data.active
      ? "Portfolio item published to the homepage."
      : "Portfolio item hidden from the homepage.",
  };
}
