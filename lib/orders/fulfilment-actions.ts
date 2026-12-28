"use server";

import type { User } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { recordAuditEvent } from "@/lib/audit/log";
import {
  AuthorizationError,
  requirePermission,
  requireRole,
} from "@/lib/auth/require-role";
import { requireUser } from "@/lib/auth/require-user";
import type { FulfilmentFormState } from "@/lib/orders/action-state";
import {
  ORDER_DELIVERABLE_BUCKET,
  ORDER_DELIVERABLE_MAX_BYTES,
  ORDER_DELIVERABLE_MIME_TYPES,
  type OrderDeliverableMimeType,
} from "@/lib/orders/deliverables";
import {
  assignmentSchema,
  deliverableUploadSchema,
  revisionRequestSchema,
  uuidSchema,
} from "@/lib/orders/schemas";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { createClient } from "@/lib/supabase/server";

function revalidateOrderPaths(orderId: string): void {
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/account/orders");
  revalidatePath(`/account/orders/${orderId}`);
  revalidatePath("/designer");
  revalidatePath(`/designer/orders/${orderId}`);
}

function fulfilmentErrorMessage(
  error: { message?: string },
  fallback: string,
): string {
  const message = error.message ?? "";
  const known = [
    "Order not found.",
    "Only delivered orders can be revised.",
    "No revision rounds remaining for this order.",
    "Only delivered orders can be accepted.",
    "Only in-progress orders can be marked delivered.",
    "Upload at least one deliverable before marking the order delivered.",
    "You do not have permission to update this order.",
  ];

  for (const candidate of known) {
    if (message.includes(candidate)) {
      return candidate;
    }
  }

  return fallback;
}

export async function assignDesigner(
  _previousState: FulfilmentFormState,
  formData: FormData,
): Promise<FulfilmentFormState> {
  let actorId: string;

  try {
    const user = await requirePermission(PERMISSIONS.ORDERS_MANAGE);
    actorId = user.id;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to assign designers.",
      };
    }

    throw error;
  }

  const parsed = assignmentSchema.safeParse({
    orderId: formData.get("orderId"),
    designerId: formData.get("designerId"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Select a designer to assign.",
    };
  }

  const supabase = await createClient();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, status")
    .eq("id", parsed.data.orderId)
    .maybeSingle();

  if (orderError) {
    return {
      status: "error",
      message: "Could not load the order. Please try again.",
    };
  }

  if (!order) {
    return { status: "error", message: "Order not found." };
  }

  const orderStatus = (order as { status: string }).status;

  if (!["awaiting_payment", "in_progress", "delivered"].includes(orderStatus)) {
    return {
      status: "error",
      message: "Designers cannot be assigned to completed or cancelled orders.",
    };
  }

  const { data: hasDesignerRole, error: roleError } = await supabase.rpc(
    "user_has_role",
    { p_user_id: parsed.data.designerId, p_role_code: "designer" },
  );

  if (roleError) {
    return {
      status: "error",
      message: "Could not verify the selected designer. Please try again.",
    };
  }

  if (hasDesignerRole !== true) {
    return {
      status: "error",
      message: "The selected user does not have the designer role.",
    };
  }

  const { error: insertError } = await supabase
    .from("order_assignments")
    .insert({
      order_id: parsed.data.orderId,
      designer_id: parsed.data.designerId,
    });

  if (insertError) {
    if (insertError.code === "23505") {
      return {
        status: "error",
        message: "This designer is already assigned to the order.",
      };
    }

    return {
      status: "error",
      message:
        insertError.message || "Could not assign the designer. Please try again.",
    };
  }

  await recordAuditEvent(supabase, {
    actorUserId: actorId,
    action: "order.designer_assigned",
    entityType: "order",
    entityId: parsed.data.orderId,
    metadata: { designer_id: parsed.data.designerId },
  });

  revalidateOrderPaths(parsed.data.orderId);

  return {
    status: "success",
    message: "Designer assigned to the order.",
  };
}

export async function unassignDesigner(
  _previousState: FulfilmentFormState,
  formData: FormData,
): Promise<FulfilmentFormState> {
  let actorId: string;

  try {
    const user = await requirePermission(PERMISSIONS.ORDERS_MANAGE);
    actorId = user.id;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to manage designer assignments.",
      };
    }

    throw error;
  }

  const parsed = assignmentSchema.safeParse({
    orderId: formData.get("orderId"),
    designerId: formData.get("designerId"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid assignment.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("order_assignments")
    .delete()
    .eq("order_id", parsed.data.orderId)
    .eq("designer_id", parsed.data.designerId)
    .select("id");

  if (error) {
    return {
      status: "error",
      message:
        error.message || "Could not remove the designer assignment. Please try again.",
    };
  }

  if (!data || data.length === 0) {
    return { status: "error", message: "Assignment not found." };
  }

  await recordAuditEvent(supabase, {
    actorUserId: actorId,
    action: "order.designer_unassigned",
    entityType: "order",
    entityId: parsed.data.orderId,
    metadata: { designer_id: parsed.data.designerId },
  });

  revalidateOrderPaths(parsed.data.orderId);

  return {
    status: "success",
    message: "Designer removed from the order.",
  };
}

export async function uploadDeliverable(
  _previousState: FulfilmentFormState,
  formData: FormData,
): Promise<FulfilmentFormState> {
  let user: User;

  try {
    user = await requireRole(["designer"]);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "Only assigned designers can upload deliverables.",
      };
    }

    throw error;
  }

  const parsed = deliverableUploadSchema.safeParse({
    orderId: formData.get("orderId"),
    note: formData.get("note") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Check the deliverable details and try again.",
    };
  }

  const file = formData.get("deliverable");

  if (!(file instanceof File) || file.size === 0) {
    return {
      status: "error",
      message: "Attach a deliverable file (PDF, PNG, JPG, WEBP or ZIP).",
    };
  }

  if (file.size > ORDER_DELIVERABLE_MAX_BYTES) {
    return {
      status: "error",
      message: "Deliverables must be 10 MB or smaller.",
    };
  }

  if (!(file.type in ORDER_DELIVERABLE_MIME_TYPES)) {
    return {
      status: "error",
      message: "Deliverables must be a PDF, PNG, JPG, WEBP or ZIP file.",
    };
  }

  const extension =
    ORDER_DELIVERABLE_MIME_TYPES[file.type as OrderDeliverableMimeType];

  const supabase = await createClient();

  const { data: assignment, error: assignmentError } = await supabase
    .from("order_assignments")
    .select("id")
    .eq("order_id", parsed.data.orderId)
    .eq("designer_id", user.id)
    .maybeSingle();

  if (assignmentError) {
    return {
      status: "error",
      message: "Could not load the order assignment. Please try again.",
    };
  }

  if (!assignment) {
    return {
      status: "error",
      message: "You are not assigned to this order.",
    };
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("status")
    .eq("id", parsed.data.orderId)
    .maybeSingle();

  if (orderError) {
    return {
      status: "error",
      message: "Could not load the order. Please try again.",
    };
  }

  if (!order) {
    return { status: "error", message: "Order not found." };
  }

  if ((order as { status: string }).status !== "in_progress") {
    return {
      status: "error",
      message: "Deliverables can only be uploaded while the order is in progress.",
    };
  }

  const filePath = `${parsed.data.orderId}/${crypto.randomUUID()}.${extension}`;
  const fileBytes = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from(ORDER_DELIVERABLE_BUCKET)
    .upload(filePath, fileBytes, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return {
      status: "error",
      message:
        "Could not upload the deliverable. Please try again or contact an administrator.",
    };
  }

  const safeName =
    file.name.trim().slice(0, 200) || `deliverable.${extension}`;

  const { error: insertError } = await supabase
    .from("order_deliverables")
    .insert({
      order_id: parsed.data.orderId,
      file_path: filePath,
      file_name: safeName,
      file_size: file.size,
      mime_type: file.type,
      note: parsed.data.note ? parsed.data.note : null,
    });

  if (insertError) {
    await supabase.storage.from(ORDER_DELIVERABLE_BUCKET).remove([filePath]);

    return {
      status: "error",
      message:
        insertError.message ||
        "Could not record the deliverable. Please try again.",
    };
  }

  await recordAuditEvent(supabase, {
    actorUserId: user.id,
    action: "order.deliverable_uploaded",
    entityType: "order",
    entityId: parsed.data.orderId,
    metadata: {
      file_name: safeName,
      file_size: file.size,
      mime_type: file.type,
    },
  });

  revalidateOrderPaths(parsed.data.orderId);

  redirect(`/designer/orders/${parsed.data.orderId}?uploaded=1`);
}

export async function markOrderDelivered(
  _previousState: FulfilmentFormState,
  formData: FormData,
): Promise<FulfilmentFormState> {
  let user: User;

  try {
    user = await requireRole(["designer"]);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "Only assigned designers can mark deliverables as delivered.",
      };
    }

    throw error;
  }

  const parsedId = uuidSchema.safeParse(formData.get("orderId"));

  if (!parsedId.success) {
    return { status: "error", message: "Invalid order." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_order_delivered", {
    p_order_id: parsedId.data,
  });

  if (error) {
    return {
      status: "error",
      message: fulfilmentErrorMessage(
        error,
        "Could not mark the order as delivered. Please try again.",
      ),
    };
  }

  await recordAuditEvent(supabase, {
    actorUserId: user.id,
    action: "order.delivered",
    entityType: "order",
    entityId: parsedId.data,
  });

  revalidateOrderPaths(parsedId.data);

  return {
    status: "success",
    message: "Order marked as delivered. The customer can now review it.",
  };
}

export async function requestRevision(
  _previousState: FulfilmentFormState,
  formData: FormData,
): Promise<FulfilmentFormState> {
  const user = await requireUser();

  const parsed = revisionRequestSchema.safeParse({
    orderId: formData.get("orderId"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Check your revision request and try again.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("request_order_revision", {
    p_order_id: parsed.data.orderId,
    p_message: parsed.data.message,
  });

  if (error) {
    return {
      status: "error",
      message: fulfilmentErrorMessage(
        error,
        "Could not request a revision. Please try again.",
      ),
    };
  }

  await recordAuditEvent(supabase, {
    actorUserId: user.id,
    action: "order.revision_requested",
    entityType: "order",
    entityId: parsed.data.orderId,
    metadata: { message_length: parsed.data.message.length },
  });

  revalidateOrderPaths(parsed.data.orderId);

  return {
    status: "success",
    message: "Revision requested. Your designer will work on the changes.",
  };
}

export async function acceptDelivery(
  _previousState: FulfilmentFormState,
  formData: FormData,
): Promise<FulfilmentFormState> {
  const user = await requireUser();

  const parsedId = uuidSchema.safeParse(formData.get("orderId"));

  if (!parsedId.success) {
    return { status: "error", message: "Invalid order." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("accept_order_delivery", {
    p_order_id: parsedId.data,
  });

  if (error) {
    return {
      status: "error",
      message: fulfilmentErrorMessage(
        error,
        "Could not accept the delivery. Please try again.",
      ),
    };
  }

  await recordAuditEvent(supabase, {
    actorUserId: user.id,
    action: "order.accepted",
    entityType: "order",
    entityId: parsedId.data,
  });

  revalidateOrderPaths(parsedId.data);

  return {
    status: "success",
    message: "Delivery accepted. This order is now complete.",
  };
}

export async function cancelOrder(
  _previousState: FulfilmentFormState,
  formData: FormData,
): Promise<FulfilmentFormState> {
  let actorId: string;

  try {
    const user = await requirePermission(PERMISSIONS.ORDERS_MANAGE);
    actorId = user.id;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to cancel orders.",
      };
    }

    throw error;
  }

  const parsedId = uuidSchema.safeParse(formData.get("orderId"));

  if (!parsedId.success) {
    return { status: "error", message: "Invalid order." };
  }

  const supabase = await createClient();
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, status")
    .eq("id", parsedId.data)
    .maybeSingle();

  if (orderError) {
    return {
      status: "error",
      message: "Could not load the order. Please try again.",
    };
  }

  if (!order) {
    return { status: "error", message: "Order not found." };
  }

  const status = (order as { status: string }).status;

  if (status === "completed" || status === "cancelled") {
    return {
      status: "error",
      message: "Completed or already cancelled orders cannot be cancelled.",
    };
  }

  const { error: updateError } = await supabase
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", parsedId.data)
    .select("id");

  if (updateError) {
    return {
      status: "error",
      message: updateError.message || "Could not cancel the order.",
    };
  }

  await recordAuditEvent(supabase, {
    actorUserId: actorId,
    action: "order.cancelled",
    entityType: "order",
    entityId: parsedId.data,
    metadata: { previous_status: status },
  });

  revalidateOrderPaths(parsedId.data);

  return { status: "success", message: "Order cancelled." };
}
