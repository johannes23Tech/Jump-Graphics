"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { initialFulfilmentFormState } from "@/lib/orders/action-state";
import { cancelOrder } from "@/lib/orders/fulfilment-actions";

export function CancelOrderForm({ orderId }: { orderId: string }) {
  const [state, formAction, isPending] = useActionState(
    cancelOrder,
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
        variant="danger"
        size="sm"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? "Cancelling order…" : "Cancel order"}
      </Button>
    </form>
  );
}
