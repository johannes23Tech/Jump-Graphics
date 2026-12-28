"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { recordAuditEvent } from "@/lib/audit/log";
import { requireUser } from "@/lib/auth/require-user";
import type { OrderFormState } from "@/lib/orders/action-state";
import { createOrderSchema } from "@/lib/orders/schemas";
import { createClient } from "@/lib/supabase/server";

export async function createOrder(
  _previousState: OrderFormState,
  formData: FormData,
): Promise<OrderFormState> {
  const user = await requireUser();

  const parsed = createOrderSchema.safeParse({
    serviceId: formData.get("serviceId"),
    quantity: formData.get("quantity"),
    brief: formData.get("brief"),
    deadline: formData.get("deadline") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Check the order details and try again.",
    };
  }

  const supabase = await createClient();
  const { data: service, error: serviceError } = await supabase
    .from("services")
    .select("id, name, price_cents, revisions_included, is_active")
    .eq("id", parsed.data.serviceId)
    .eq("is_active", true)
    .maybeSingle();

  if (serviceError) {
    return {
      status: "error",
      message: "Could not load the selected service. Please try again.",
    };
  }

  if (!service) {
    return {
      status: "error",
      message: "The selected service is not available. Choose a service from the rate card.",
    };
  }

  const row = service as {
    id: string;
    name: string;
    price_cents: number;
    revisions_included: number;
  };

  const { data, error } = await supabase
    .from("orders")
    .insert({
      customer_id: user.id,
      service_id: row.id,
      service_name: row.name,
      unit_price_cents: row.price_cents,
      quantity: parsed.data.quantity,
      total_cents: row.price_cents * parsed.data.quantity,
      brief: parsed.data.brief,
      deadline: parsed.data.deadline ? parsed.data.deadline : null,
      revisions_included: row.revisions_included,
      status: "awaiting_payment",
    })
    .select("id")
    .maybeSingle();

  if (error) {
    return {
      status: "error",
      message: error.message || "Could not create your order. Please try again.",
    };
  }

  if (!data) {
    return {
      status: "error",
      message: "Could not create your order. Please try again.",
    };
  }

  const orderId = (data as { id: string }).id;

  await recordAuditEvent(supabase, {
    actorUserId: user.id,
    action: "order.created",
    entityType: "order",
    entityId: orderId,
    metadata: {
      service_id: row.id,
      quantity: parsed.data.quantity,
      total_cents: row.price_cents * parsed.data.quantity,
    },
  });

  revalidatePath("/account/orders");
  revalidatePath("/admin/orders");
  redirect(`/account/orders/${orderId}?created=1`);
}
