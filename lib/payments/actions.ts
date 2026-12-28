"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { recordAuditEvent } from "@/lib/audit/log";
import { AuthorizationError, requirePermission } from "@/lib/auth/require-role";
import { requireUser } from "@/lib/auth/require-user";
import type {
  EftDetailsFormState,
  PaymentProofFormState,
  ReviewPaymentFormState,
} from "@/lib/payments/action-state";
import {
  PAYMENT_PROOF_MAX_BYTES,
  PAYMENT_PROOF_MIME_TYPES,
  type PaymentProofMimeType,
} from "@/lib/payments/proof";
import {
  eftDetailsSchema,
  paymentProofSchema,
  reviewPaymentSchema,
} from "@/lib/payments/schemas";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { createClient } from "@/lib/supabase/server";

const PROOF_BUCKET = "payment-proofs";

export async function submitPaymentProof(
  _previousState: PaymentProofFormState,
  formData: FormData,
): Promise<PaymentProofFormState> {
  const user = await requireUser();

  const parsed = paymentProofSchema.safeParse({
    orderId: formData.get("orderId"),
    amount: formData.get("amount"),
    reference: formData.get("reference"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Check the payment details and try again.",
    };
  }

  const proof = formData.get("proof");

  if (!(proof instanceof File) || proof.size === 0) {
    return {
      status: "error",
      message: "Attach a proof of payment file (PDF, PNG or JPG).",
    };
  }

  if (proof.size > PAYMENT_PROOF_MAX_BYTES) {
    return {
      status: "error",
      message: "Proof of payment must be 5 MB or smaller.",
    };
  }

  if (!(proof.type in PAYMENT_PROOF_MIME_TYPES)) {
    return {
      status: "error",
      message: "Proof of payment must be a PDF, PNG or JPG file.",
    };
  }

  const extension =
    PAYMENT_PROOF_MIME_TYPES[proof.type as PaymentProofMimeType];

  const supabase = await createClient();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, status")
    .eq("id", parsed.data.orderId)
    .eq("customer_id", user.id)
    .maybeSingle();

  if (orderError) {
    return {
      status: "error",
      message: "Could not load your order. Please try again.",
    };
  }

  if (!order) {
    return {
      status: "error",
      message: "Order not found.",
    };
  }

  if ((order as { status: string }).status !== "awaiting_payment") {
    return {
      status: "error",
      message: "This order is not awaiting payment.",
    };
  }

  const { data: existingPayment } = await supabase
    .from("payments")
    .select("id")
    .eq("order_id", parsed.data.orderId)
    .eq("status", "submitted")
    .maybeSingle();

  if (existingPayment) {
    return {
      status: "error",
      message: "A proof of payment is already awaiting verification for this order.",
    };
  }

  const proofPath = `${parsed.data.orderId}/${crypto.randomUUID()}.${extension}`;
  const fileBytes = await proof.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from(PROOF_BUCKET)
    .upload(proofPath, fileBytes, {
      contentType: proof.type,
      upsert: false,
    });

  if (uploadError) {
    return {
      status: "error",
      message:
        "Could not upload your proof of payment. Please try again or contact us.",
    };
  }

  const { error: insertError } = await supabase.from("payments").insert({
    order_id: parsed.data.orderId,
    amount_cents: parsed.data.amount,
    method: "eft",
    reference: parsed.data.reference,
    proof_path: proofPath,
  });

  if (insertError) {
    // Best-effort cleanup of the uploaded object if the payment row failed.
    await supabase.storage.from(PROOF_BUCKET).remove([proofPath]);

    if (insertError.code === "23505") {
      return {
        status: "error",
        message:
          "A proof of payment is already awaiting verification for this order.",
      };
    }

    return {
      status: "error",
      message:
        "Could not record your proof of payment. Please try again or contact us.",
    };
  }

  await recordAuditEvent(supabase, {
    actorUserId: user.id,
    action: "payment.proof_submitted",
    entityType: "order",
    entityId: parsed.data.orderId,
    metadata: { amount_cents: parsed.data.amount },
  });

  revalidatePath("/account/orders");
  revalidatePath(`/account/orders/${parsed.data.orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${parsed.data.orderId}`);

  redirect(`/account/orders/${parsed.data.orderId}?payment=submitted`);
}

export async function reviewPayment(
  _previousState: ReviewPaymentFormState,
  formData: FormData,
): Promise<ReviewPaymentFormState> {
  let actorId: string;

  try {
    const user = await requirePermission(PERMISSIONS.PAYMENTS_VERIFY);
    actorId = user.id;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to verify payments.",
      };
    }

    throw error;
  }

  const parsed = reviewPaymentSchema.safeParse({
    orderId: formData.get("orderId"),
    paymentId: formData.get("paymentId"),
    decision: formData.get("decision"),
    note: formData.get("note") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Check the review details and try again.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("review_payment", {
    p_payment_id: parsed.data.paymentId,
    p_decision: parsed.data.decision,
    p_note: parsed.data.note ? parsed.data.note : null,
  });

  if (error) {
    const message = error.message.toLowerCase();

    if (message.includes("permission")) {
      return {
        status: "error",
        message: "You do not have permission to verify payments.",
      };
    }

    if (message.includes("already been reviewed")) {
      return {
        status: "error",
        message: "This payment has already been reviewed.",
      };
    }

    if (message.includes("not found")) {
      return {
        status: "error",
        message: "Payment not found.",
      };
    }

    return {
      status: "error",
      message: error.message || "Could not review the payment.",
    };
  }

  await recordAuditEvent(supabase, {
    actorUserId: actorId,
    action:
      parsed.data.decision === "verified"
        ? "payment.verified"
        : "payment.rejected",
    entityType: "payment",
    entityId: parsed.data.paymentId,
    metadata: { order_id: parsed.data.orderId },
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${parsed.data.orderId}`);
  revalidatePath("/account/orders");
  revalidatePath(`/account/orders/${parsed.data.orderId}`);

  return {
    status: "success",
    message:
      parsed.data.decision === "verified"
        ? "Payment verified. The order is now in progress."
        : "Payment proof rejected. The customer can submit new proof.",
  };
}

export async function saveEftDetails(
  _previousState: EftDetailsFormState,
  formData: FormData,
): Promise<EftDetailsFormState> {
  let actorId: string;

  try {
    const user = await requirePermission(PERMISSIONS.SETTINGS_MANAGE);
    actorId = user.id;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to update payment details.",
      };
    }

    throw error;
  }

  const parsed = eftDetailsSchema.safeParse({
    bankName: formData.get("bankName") ?? "",
    accountName: formData.get("accountName") ?? "",
    accountNumber: formData.get("accountNumber") ?? "",
    branchCode: formData.get("branchCode") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Check the payment details and try again.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payment_settings")
    .update({
      bank_name: parsed.data.bankName || null,
      account_name: parsed.data.accountName || null,
      account_number: parsed.data.accountNumber || null,
      branch_code: parsed.data.branchCode || null,
    })
    .eq("id", 1)
    .select("id")
    .maybeSingle();

  if (error) {
    return {
      status: "error",
      message: error.message || "Could not save payment details.",
    };
  }

  if (!data) {
    return {
      status: "error",
      message:
        "Payment details could not be updated. Check your permissions or apply migration 0006_orders_and_payments.sql.",
    };
  }

  await recordAuditEvent(supabase, {
    actorUserId: actorId,
    action: "payment_settings.updated",
    entityType: "payment_settings",
  });

  revalidatePath("/admin/settings");
  revalidatePath("/account/orders", "layout");

  return {
    status: "success",
    message: "EFT payment details saved.",
  };
}
