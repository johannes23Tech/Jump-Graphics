"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { initialFulfilmentFormState } from "@/lib/orders/action-state";
import { acceptDelivery } from "@/lib/orders/fulfilment-actions";

export function AcceptDeliveryForm({ orderId }: { orderId: string }) {
  const [state, formAction, isPending] = useActionState(
    acceptDelivery,
    initialFulfilmentFormState,
  );

  return (
    <form action={formAction} className="space-y-3">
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

      <Button
        type="submit"
        variant="gold"
        size="sm"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? "Accepting delivery…" : "Accept delivery"}
      </Button>
    </form>
  );
}
