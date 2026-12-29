"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { initialFulfilmentFormState } from "@/lib/orders/action-state";
import { ORDER_DELIVERABLE_ACCEPT } from "@/lib/orders/deliverables";
import { uploadDeliverable } from "@/lib/orders/fulfilment-actions";

export function DeliverableUploadForm({ orderId }: { orderId: string }) {
  const [state, formAction, isPending] = useActionState(
    uploadDeliverable,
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

      <div className="space-y-2">
        <Label htmlFor={`deliverable-file-${orderId}`}>Deliverable file</Label>
        <Input
          id={`deliverable-file-${orderId}`}
          name="deliverable"
          type="file"
          accept={ORDER_DELIVERABLE_ACCEPT}
          required
        />
        <p className="text-xs text-neutral-600">
          PDF, PNG, JPG, WEBP or ZIP up to 10 MB.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`deliverable-note-${orderId}`}>
          Note for the customer (optional)
        </Label>
        <Textarea
          id={`deliverable-note-${orderId}`}
          name="note"
          rows={2}
          maxLength={500}
          placeholder="Add any handover notes or revision details."
        />
      </div>

      <Button
        type="submit"
        variant="gold"
        size="md"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? "Uploading file…" : "Upload deliverable"}
      </Button>
    </form>
  );
}
