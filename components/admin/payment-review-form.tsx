"use client";

import { useActionState, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { initialReviewPaymentFormState } from "@/lib/payments/action-state";
import { reviewPayment } from "@/lib/payments/actions";

export function PaymentReviewForm({
  orderId,
  paymentId,
}: {
  orderId: string;
  paymentId: string;
}) {
  const [state, formAction, isPending] = useActionState(
    reviewPayment,
    initialReviewPaymentFormState,
  );
  const [pendingDecision, setPendingDecision] = useState<
    "verified" | "rejected" | null
  >(null);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="paymentId" value={paymentId} />

      {state.status === "error" && state.message ? (
        <Alert variant="danger">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      {state.status === "success" && state.message ? (
        <Alert variant="success">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor={`review-note-${paymentId}`}>Review note</Label>
        <Textarea
          id={`review-note-${paymentId}`}
          name="note"
          rows={2}
          maxLength={500}
          placeholder="Optional when verifying; required when rejecting."
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          name="decision"
          value="verified"
          variant="gold"
          size="sm"
          disabled={isPending}
          aria-busy={isPending && pendingDecision === "verified"}
          onClick={() => setPendingDecision("verified")}
        >
          {isPending && pendingDecision === "verified"
            ? "Verifying payment…"
            : "Verify payment"}
        </Button>
        <Button
          type="submit"
          name="decision"
          value="rejected"
          variant="danger"
          size="sm"
          disabled={isPending}
          aria-busy={isPending && pendingDecision === "rejected"}
          onClick={() => setPendingDecision("rejected")}
        >
          {isPending && pendingDecision === "rejected"
            ? "Rejecting proof…"
            : "Reject proof"}
        </Button>
      </div>
    </form>
  );
}
