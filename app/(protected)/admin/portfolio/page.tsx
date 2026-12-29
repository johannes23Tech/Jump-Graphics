import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Images } from "lucide-react";

import { PortfolioItemActions } from "@/components/admin/portfolio-item-actions";
import { PortfolioUploadForm } from "@/components/admin/portfolio-upload-form";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryTintClasses, PORTFOLIO_TAGS } from "@/config/portfolio";
import { AuthorizationError, requirePermission } from "@/lib/auth/require-role";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { PORTFOLIO_BUCKET } from "@/lib/portfolio/images";
import {
  mapPortfolioRow,
  type AdminPortfolioItem,
  type PortfolioItemRow,
} from "@/lib/portfolio/types";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Portfolio | JUMP GRAPHICS",
};

const PORTFOLIO_COLUMNS =
  "id, title, category, summary, alt_text, image_path, image_width, image_height, tags, is_active, sort_order, created_at";

type PortfolioLoadResult =
  | { ok: true; items: AdminPortfolioItem[] }
  | { ok: false; reason: "forbidden" | "missing_migration" | "error"; message?: string };

function isMissingMigration(error: {
  code?: string | null;
  message?: string | null;
}): boolean {
  const message = (error.message ?? "").toLowerCase();
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    message.includes("portfolio_items") ||
    message.includes("schema cache")
  );
}

export default function AdminPortfolioPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
      <Link
        href="/admin"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to admin
      </Link>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-black tracking-tight text-brand-black">
            Portfolio
          </h1>
          <p className="mt-3 text-neutral-600">
            Upload and manage the real design work shown in the Selected Work
            gallery on the homepage. Only publish work you have permission to
            share publicly.
          </p>
        </div>
        <Link
          href="/#work"
          className={buttonClasses("outline", "md", "shrink-0")}
        >
          View homepage gallery
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8">
        <Suspense fallback={<PortfolioAdminSkeleton />}>
          <PortfolioContent />
        </Suspense>
      </div>
    </section>
  );
}

function PortfolioAdminSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <Skeleton className="h-96 w-full rounded-xl" />
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-40 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

async function loadAdminPortfolio(): Promise<PortfolioLoadResult> {
  try {
    await requirePermission(PERMISSIONS.SERVICES_MANAGE);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return { ok: false, reason: "forbidden" };
    }

    throw error;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("portfolio_items")
    .select(PORTFOLIO_COLUMNS)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingMigration(error)) {
      return { ok: false, reason: "missing_migration" };
    }

    return {
      ok: false,
      reason: "error",
      message: `Failed to load portfolio items: ${error.message}`,
    };
  }

  const items = ((data ?? []) as PortfolioItemRow[]).map((row) => {
    const {
      data: { publicUrl },
    } = supabase.storage.from(PORTFOLIO_BUCKET).getPublicUrl(row.image_path);
    const item = mapPortfolioRow(row, publicUrl, PORTFOLIO_TAGS);

    return {
      ...item,
      imagePath: row.image_path,
      isActive: row.is_active,
    };
  });

  return { ok: true, items };
}

async function PortfolioContent() {
  const result = await loadAdminPortfolio();

  if (!result.ok) {
    if (result.reason === "forbidden") {
      return (
        <Alert variant="danger">
          <AlertTitle>Access denied</AlertTitle>
          <AlertDescription>
            Managing the portfolio requires the{" "}
            <code>services.manage</code> permission.
          </AlertDescription>
        </Alert>
      );
    }

    if (result.reason === "missing_migration") {
      return (
        <Alert variant="warning">
          <AlertTitle>Portfolio setup required</AlertTitle>
          <AlertDescription>
            Apply{" "}
            <code className="font-semibold">
              supabase/migrations/0008_portfolio.sql
            </code>{" "}
            in the Supabase SQL editor to create the portfolio table and the
            public image bucket. Reload this page once it has been applied.
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert variant="danger">
        <AlertTitle>Could not load portfolio items</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-surface text-brand-gold-dark"
            >
              <Images className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-brand-black">
                Add portfolio item
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                Uploaded images appear immediately in the homepage Selected
                Work gallery under their category and tags.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <PortfolioUploadForm />
        </CardContent>
      </Card>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-brand-black">
            Gallery items
          </h2>
          <Badge variant="gold">
            {result.items.length}{" "}
            {result.items.length === 1 ? "item" : "items"}
          </Badge>
        </div>

        {result.items.length === 0 ? (
          <Card className="mt-4">
            <CardHeader>
              <h3 className="text-lg font-bold text-brand-black">
                No portfolio items yet
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                The homepage shows a clean &ldquo;portfolio coming soon&rdquo;
                state until you upload your first piece above.
              </p>
            </CardHeader>
          </Card>
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {result.items.map((item) => (
              <li key={item.id}>
                <Card className="h-full">
                  <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
                    <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-brand-muted p-2 sm:h-32 sm:w-28">
                      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-md bg-white p-1.5">
                        <Image
                          src={item.image}
                          alt=""
                          width={item.width}
                          height={item.height}
                          sizes="112px"
                          className="h-full w-full object-contain"
                        />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                            categoryTintClasses[item.category]
                          }`}
                        >
                          {item.category}
                        </span>
                        <Badge variant={item.isActive ? "success" : "neutral"}>
                          {item.isActive ? "Visible" : "Hidden"}
                        </Badge>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-brand-black">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                        {item.summary}
                      </p>
                      <p className="mt-2 text-xs text-neutral-500">
                        Sort order {item.sortOrder}
                        {item.tags.length > 0
                          ? ` · ${item.tags.join(", ")}`
                          : ""}
                      </p>
                      <div className="mt-4">
                        <PortfolioItemActions
                          itemId={item.id}
                          title={item.title}
                          isActive={item.isActive}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
