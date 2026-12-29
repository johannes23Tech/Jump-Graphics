"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialPaymentProofFormState } from "@/lib/payments/action-state";
import { submitPaymentProof } from "@/lib/payments/actions";
import { PAYMENT_PROOF_ACCEPT } from "@/lib/payments/proof";
import { formatZar } from "@/lib/services/format";

export function PaymentProofForm({
  orderId,
  defaultAmountCents,
}: {
  orderId: string;
  defaultAmountCents: number;
}) {
  const [state, formAction, isPending] = useActionState(
    submitPaymentProof,
    initialPaymentProofFormState,
  );

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="orderId" value={orderId} />

      {state.status === "error" && state.message ? (
        <Alert variant="danger">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="payment-amount">Amount paid (ZAR)</Label>
          <Input
            id="payment-amount"
            name="amount"
            type="text"
            inputMode="decimal"
            defaultValue={(defaultAmountCents / 100).toFixed(2)}
            aria-describedby="payment-amount-hint"
            required
          />
          <p id="payment-amount-hint" className="text-xs text-neutral-600">
            Order total: {formatZar(defaultAmountCents)}
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="payment-reference">Payment reference</Label>
          <Input
            id="payment-reference"
            name="reference"
            type="text"
            placeholder="Reference shown on your bank transfer"
            maxLength={120}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="payment-proof">Proof of payment</Label>
        <Input
          id="payment-proof"
          name="proof"
          type="file"
          accept={PAYMENT_PROOF_ACCEPT}
          aria-describedby="payment-proof-hint"
          required
        />
        <p id="payment-proof-hint" className="text-xs leading-relaxed text-neutral-600">
          PDF, PNG or JPG up to 5 MB. Uploading proof does not mark your order
          as paid — our team must verify it first.
        </p>
      </div>

      <Button
        type="submit"
        variant="gold"
        size="md"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? "Uploading slip…" : "Upload proof of payment"}
      </Button>
    </form>
  );
}
