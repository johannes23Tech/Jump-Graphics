import { z } from "zod";

import { uuidSchema } from "@/lib/orders/schemas";

const amountSchema = z
  .string()
  .trim()
  .regex(/^\d{1,7}(\.\d{1,2})?$/, "Enter an amount like 450 or 450.00.")
  .transform((value) => Math.round(Number(value) * 100))
  .pipe(z.number().int().min(1, "Enter an amount greater than R0."));

const optionalText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label} is too long.`)
    .optional()
    .default("");

export const paymentProofSchema = z.object({
  orderId: uuidSchema,
  amount: amountSchema,
  reference: z
    .string()
    .trim()
    .min(2, "Enter the payment reference from your bank transfer.")
    .max(120, "Payment reference is too long."),
});

export const reviewPaymentSchema = z
  .object({
    orderId: uuidSchema,
    paymentId: uuidSchema,
    decision: z.enum(["verified", "rejected"], {
      error: "Choose whether to verify or reject this payment.",
    }),
    note: optionalText("Note", 500),
  })
  .superRefine((value, ctx) => {
    if (value.decision === "rejected" && value.note.length < 3) {
      ctx.addIssue({
        code: "custom",
        path: ["note"],
        message: "Add a short reason for rejecting this payment.",
      });
    }
  });

export const eftDetailsSchema = z.object({
  bankName: optionalText("Bank name", 80),
  accountName: optionalText("Account name", 80),
  accountNumber: optionalText("Account number", 40),
  branchCode: optionalText("Branch code", 20),
});
