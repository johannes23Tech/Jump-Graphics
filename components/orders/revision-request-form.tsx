"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { initialFulfilmentFormState } from "@/lib/orders/action-state";
import { requestRevision } from "@/lib/orders/fulfilment-actions";

export function RevisionRequestForm({ orderId }: { orderId: string }) {
  const [state, formAction, isPending] = useActionState(
    requestRevision,
    initialFulfilmentFormState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="orderId" value={orderId} />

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
        <Label htmlFor={`revision-message-${orderId}`}>
          What should we change?
        </Label>
        <Textarea
          id={`revision-message-${orderId}`}
          name="message"
          rows={3}
          minLength={5}
          maxLength={3000}
          placeholder="Describe the changes you need in this revision round."
          required
        />
      </div>

      <Button
        type="submit"
        variant="outline"
        size="sm"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? "Sending revision request…" : "Request revision"}
      </Button>
    </form>
  );
}
