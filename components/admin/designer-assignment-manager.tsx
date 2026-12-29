"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { initialFulfilmentFormState } from "@/lib/orders/action-state";
import { assignDesigner, unassignDesigner } from "@/lib/orders/fulfilment-actions";
import type { DesignerOption } from "@/lib/orders/fulfilment-types";

export function AssignDesignerForm({
  orderId,
  designers,
}: {
  orderId: string;
  designers: DesignerOption[];
}) {
  const [state, formAction, isPending] = useActionState(
    assignDesigner,
    initialFulfilmentFormState,
  );

  if (designers.length === 0) {
    return (
      <Alert variant="info">
        <AlertDescription>
          No users have the designer role yet.{" "}
          <Link
            href="/admin/designers"
            className="font-medium underline underline-offset-4"
          >
            Open Designers
          </Link>{" "}
          to grant the designer role to a registered account.
        </AlertDescription>
      </Alert>
    );
  }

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
        <Label htmlFor={`assign-designer-${orderId}`}>Assign designer</Label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            id={`assign-designer-${orderId}`}
            name="designerId"
            required
            defaultValue=""
            className="h-11 w-full rounded-lg border border-neutral-300 bg-white px-3.5 text-sm text-brand-black shadow-xs transition-[border-color,box-shadow] focus:border-brand-gold-dark focus:outline-none focus:ring-2 focus:ring-brand-gold/35"
          >
            <option value="" disabled>
              Select a designer
            </option>
            {designers.map((designer) => (
              <option key={designer.id} value={designer.id}>
                {designer.fullName ?? "Unnamed designer"}
                {designer.email ? ` (${designer.email})` : ""}
              </option>
            ))}
          </select>
          <Button
            type="submit"
            variant="gold"
            size="md"
            className="sm:w-auto"
            disabled={isPending}
            aria-busy={isPending}
          >
            {isPending ? "Assigning designer…" : "Assign designer"}
          </Button>
        </div>
      </div>
    </form>
  );
}

export function UnassignDesignerButton({
  orderId,
  designerId,
}: {
  orderId: string;
  designerId: string;
}) {
  const [state, formAction, isPending] = useActionState(
    unassignDesigner,
    initialFulfilmentFormState,
  );

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="designerId" value={designerId} />

      <Button
        type="submit"
        variant="danger"
        size="sm"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? "Removing designer…" : "Remove designer"}
      </Button>

      {state.status === "error" && state.message ? (
        <p className="text-xs text-red-700">{state.message}</p>
      ) : null}
    </form>
  );
}
