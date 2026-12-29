"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { initialServiceFormState } from "@/lib/services/action-state";
import { saveService } from "@/lib/services/actions";
import type { Service } from "@/lib/services/types";

function priceInputValue(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function ServiceForm({ service }: { service?: Service }) {
  const [state, formAction, isPending] = useActionState(
    saveService,
    initialServiceFormState,
  );

  return (
    <form action={formAction} className="space-y-6">
      {service ? <input type="hidden" name="id" value={service.id} /> : null}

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

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            name="name"
            type="text"
            defaultValue={service?.name ?? ""}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            name="slug"
            type="text"
            placeholder="e.g. logo-design"
            defaultValue={service?.slug ?? ""}
            required
          />
          <p className="text-xs text-neutral-600">
            Lowercase letters, numbers and single hyphens. Must be unique.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={service?.description ?? ""}
          required
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="price">Price (ZAR)</Label>
          <Input
            id="price"
            name="price"
            type="text"
            inputMode="decimal"
            placeholder="450.00"
            defaultValue={service ? priceInputValue(service.priceCents) : ""}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="revisionsIncluded">Revisions included</Label>
          <Input
            id="revisionsIncluded"
            name="revisionsIncluded"
            type="number"
            min={0}
            max={50}
            step={1}
            defaultValue={service?.revisionsIncluded ?? 2}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="sortOrder">Sort order</Label>
          <Input
            id="sortOrder"
            name="sortOrder"
            type="number"
            min={0}
            max={10000}
            step={1}
            defaultValue={service?.sortOrder ?? 0}
            required
          />
        </div>
      </div>

      <div className="flex items-start gap-3">
        <input
          id="isActive"
          name="isActive"
          type="checkbox"
          defaultChecked={service?.isActive ?? true}
          className="mt-1 h-4 w-4 rounded border-neutral-300 accent-brand-gold"
        />
        <div>
          <Label htmlFor="isActive">Active</Label>
          <p className="text-xs text-neutral-600">
            Active services appear on the public services page and rate card.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="submit"
          variant="gold"
          size="md"
          disabled={isPending}
          aria-busy={isPending}
        >
          {isPending
            ? service
              ? "Saving service changes…"
              : "Creating service…"
            : service
              ? "Save service changes"
              : "Create service"}
        </Button>
        <Link
          href="/admin/services"
          className={buttonClasses("outline", "md")}
        >
          Back to services
        </Link>
      </div>
    </form>
  );
}
