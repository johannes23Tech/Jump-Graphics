"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { initialOrderFormState } from "@/lib/orders/action-state";
import { createOrder } from "@/lib/orders/actions";
import { formatRevisions, formatZar } from "@/lib/services/format";
import type { Service } from "@/lib/services/types";

export function OrderForm({ service }: { service: Service }) {
  const [state, formAction, isPending] = useActionState(
    createOrder,
    initialOrderFormState,
  );
  const [quantityInput, setQuantityInput] = useState("1");

  const parsedQuantity = Number.parseInt(quantityInput, 10);
  const quantity = Number.isNaN(parsedQuantity)
    ? 1
    : Math.min(100, Math.max(1, parsedQuantity));

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="serviceId" value={service.id} />

      {state.status === "error" && state.message ? (
        <Alert variant="danger">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="rounded-md border border-neutral-200 bg-brand-surface p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm text-neutral-600">
            {formatZar(service.priceCents)} each ·{" "}
            {formatRevisions(service.revisionsIncluded)}
          </p>
          <p className="text-lg font-black text-brand-black">
            Total: {formatZar(service.priceCents * quantity)}
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="quantity">Quantity</Label>
          <Input
            id="quantity"
            name="quantity"
            type="number"
            min={1}
            max={100}
            step={1}
            value={quantityInput}
            onChange={(event) => setQuantityInput(event.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="deadline">Requested deadline (optional)</Label>
          <Input
            id="deadline"
            name="deadline"
            type="date"
            aria-describedby="deadline-hint"
          />
          <p id="deadline-hint" className="text-xs text-neutral-600">
            We will confirm the timeline with you after payment.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="brief">Project brief</Label>
        <Textarea
          id="brief"
          name="brief"
          rows={6}
          minLength={10}
          maxLength={5000}
          placeholder="Tell us about your project, the text to include, your brand colours, and anything else we should know."
          required
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="submit"
          variant="gold"
          size="md"
          disabled={isPending}
          aria-busy={isPending}
        >
          {isPending ? "Creating order…" : "Create order"}
        </Button>
        <Link href="/services" className={buttonClasses("outline", "md")}>
          Back to services
        </Link>
      </div>
    </form>
  );
}
