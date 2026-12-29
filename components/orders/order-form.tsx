"use client";

import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import { AssetDropzone } from "@/components/orders/asset-dropzone";
import { BriefChipGroup } from "@/components/orders/brief-chip-group";
import { BriefSummaryPreview } from "@/components/orders/brief-summary-preview";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { initialOrderFormState } from "@/lib/orders/action-state";
import { createOrder } from "@/lib/orders/actions";
import {
  COLOR_SOURCE_OPTIONS,
  DELIVERABLE_OPTIONS,
  DETAIL_OPTIONS,
  EMAIL_CLIENT_OPTIONS,
  STYLE_OPTIONS,
  getDefaultBriefSelection,
  hasBriefContent,
  synthesizeBrief,
  type BriefSelection,
  type StagedAsset,
} from "@/lib/orders/brief";
import { formatRevisions, formatZar } from "@/lib/services/format";
import type { Service } from "@/lib/services/types";

type ConditionalFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  maxLength?: number;
};

function ConditionalField({
  id,
  label,
  value,
  onChange,
  placeholder,
  maxLength = 180,
}: ConditionalFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="field-reveal mt-3">
      <Label htmlFor={id} className="text-xs font-semibold text-[#374151]">
        {label}
      </Label>
      <Input
        ref={inputRef}
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className="mt-1.5 rounded-full px-4"
      />
    </div>
  );
}

function BriefSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-[#E5E7EB] pt-4 first:border-t-0 first:pt-0">
      <div className="mb-2.5">
        <h3 className="text-sm font-black tracking-tight text-[#111827]">
          {title}
        </h3>
        {description ? (
          <p className="mt-0.5 text-xs leading-relaxed text-neutral-600">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function OrderForm({ service }: { service: Service }) {
  const [state, formAction, isPending] = useActionState(
    createOrder,
    initialOrderFormState,
  );
  const [quantityInput, setQuantityInput] = useState("1");
  const [selection, setSelection] = useState<BriefSelection>(() =>
    getDefaultBriefSelection(service.slug),
  );
  const [assets, setAssets] = useState<StagedAsset[]>([]);
  const [clientError, setClientError] = useState<string | null>(null);

  const parsedQuantity = Number.parseInt(quantityInput, 10);
  const quantity = Number.isNaN(parsedQuantity)
    ? 1
    : Math.min(100, Math.max(1, parsedQuantity));
  const totalCents = service.priceCents * quantity;
  const brief = synthesizeBrief(service.name, selection, assets);
  const hasContent = hasBriefContent(selection);
  const isUploading = assets.some((asset) => asset.status === "uploading");
  const canSubmit = hasContent && !isUploading && !isPending;
  const briefTooLong = brief.length > 5000;

  function updateSelection(patch: Partial<BriefSelection>) {
    setSelection((current) => ({ ...current, ...patch }));
    if (clientError) setClientError(null);
  }

  function setQuantity(next: number) {
    setQuantityInput(String(Math.min(100, Math.max(1, next))));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!hasContent) {
      event.preventDefault();
      setClientError(
        "Select at least one detail or add a note before creating your order.",
      );
      return;
    }
    if (brief.trim().length < 10) {
      event.preventDefault();
      setClientError(
        "Add a little more detail so your brief is at least 10 characters.",
      );
      return;
    }
    if (isUploading) {
      event.preventDefault();
      setClientError("Wait for your files to finish uploading, then try again.");
      return;
    }
    if (briefTooLong) {
      event.preventDefault();
      setClientError("Your brief is over 5,000 characters. Shorten it slightly.");
      return;
    }
    setClientError(null);
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="min-w-0 space-y-5"
    >
      <input type="hidden" name="serviceId" value={service.id} />
      <input type="hidden" name="brief" value={brief} />

      {state.status === "error" && state.message ? (
        <Alert variant="danger">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      {clientError ? (
        <Alert variant="danger">
          <AlertDescription>{clientError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF8F3]/75 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#7a6112]">
              Selected service
            </p>
            <p className="mt-1 text-base font-black leading-snug tracking-tight text-[#111827]">
              {service.name}
            </p>
          </div>
          <p className="shrink-0 rounded-full bg-white px-3 py-1 text-sm font-black text-[#111827] ring-1 ring-[#E5E7EB]">
            {formatZar(service.priceCents)}
          </p>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
          {service.description}
        </p>
        <p className="mt-2 inline-flex rounded-full bg-[#C49A1A]/15 px-2.5 py-1 text-[11px] font-bold text-[#5f4b0d]">
          {formatRevisions(service.revisionsIncluded)}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="quantity">Quantity</Label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQuantity(quantity - 1)}
              aria-label="Decrease quantity"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111827] transition-colors hover:border-[#C49A1A] hover:bg-[#FAF8F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A]"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <Input
              id="quantity"
              name="quantity"
              type="number"
              min={1}
              max={100}
              step={1}
              inputMode="numeric"
              value={quantityInput}
              onChange={(event) => setQuantityInput(event.target.value)}
              onBlur={() => setQuantityInput(String(quantity))}
              required
              className="h-11 w-16 rounded-full px-2 text-center font-bold"
            />
            <button
              type="button"
              onClick={() => setQuantity(quantity + 1)}
              aria-label="Increase quantity"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111827] transition-colors hover:border-[#C49A1A] hover:bg-[#FAF8F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="deadline">Requested deadline (optional)</Label>
          <Input
            id="deadline"
            name="deadline"
            type="date"
            aria-describedby="deadline-hint"
            className="rounded-full px-4"
          />
          <p id="deadline-hint" className="text-xs leading-relaxed text-neutral-600">
            We will confirm the timeline with you after payment.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#111827] px-4 py-3 text-white">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65">
            Total
          </p>
          <p className="text-[11px] text-white/65">
            {formatZar(service.priceCents)} × {quantity}
          </p>
        </div>
        <p
          className="text-xl font-black tracking-tight text-white"
          aria-live="polite"
        >
          {formatZar(totalCents)}
        </p>
      </div>

      <div className="space-y-5">
        <BriefSection
          title="Guided brief"
          description="Tap what applies — we compile it into your brief automatically."
        >
          <div className="space-y-5">
            <div>
              <BriefChipGroup
                id="brief-details"
                label="Details to include"
                hint="Select every detail you want designed."
                options={DETAIL_OPTIONS}
                value={selection.details}
                multiple
                onChange={(next) =>
                  updateSelection({ details: next as string[] })
                }
              />
              {selection.details.includes("Other") ? (
                <ConditionalField
                  id="brief-detail-other"
                  label="What else should we include?"
                  value={selection.detailOther}
                  onChange={(value) => updateSelection({ detailOther: value })}
                  placeholder="e.g. pronouns, department, booking link"
                />
              ) : null}
            </div>

            <div className="border-t border-[#E5E7EB] pt-4">
              <BriefChipGroup
                id="brief-email-client"
                label="Email client / target format"
                hint="Choose one so we can format and test the right way."
                options={EMAIL_CLIENT_OPTIONS}
                value={selection.emailClient}
                onChange={(next) =>
                  updateSelection({ emailClient: next as string })
                }
              />
            </div>

            <div className="border-t border-[#E5E7EB] pt-4">
              <BriefChipGroup
                id="brief-style"
                label="Style / vibe"
                options={STYLE_OPTIONS}
                value={selection.style}
                onChange={(next) => updateSelection({ style: next as string })}
              />
              {selection.style === "Other" ? (
                <ConditionalField
                  id="brief-style-other"
                  label="Describe the style you have in mind"
                  value={selection.styleOther}
                  onChange={(value) => updateSelection({ styleOther: value })}
                  placeholder="e.g. modern serif with a gold accent"
                />
              ) : null}
            </div>

            <div className="border-t border-[#E5E7EB] pt-4">
              <BriefChipGroup
                id="brief-colors"
                label="Color source"
                options={COLOR_SOURCE_OPTIONS}
                value={selection.colorSource}
                onChange={(next) =>
                  updateSelection({ colorSource: next as string })
                }
              />
              {selection.colorSource === "Custom hex/notes" ? (
                <ConditionalField
                  id="brief-colors-custom"
                  label="Custom hex codes or color notes"
                  value={selection.customColors}
                  onChange={(value) => updateSelection({ customColors: value })}
                  placeholder="#141414, #C49A1A or brand notes"
                />
              ) : null}
            </div>

            <div className="border-t border-[#E5E7EB] pt-4">
              <BriefChipGroup
                id="brief-deliverables"
                label="Deliverable needs"
                options={DELIVERABLE_OPTIONS}
                value={selection.deliverables}
                multiple
                onChange={(next) =>
                  updateSelection({ deliverables: next as string[] })
                }
              />
            </div>
          </div>
        </BriefSection>

        <BriefSection
          title="Assets & references"
          description="Staged files are previewed here and their filenames are included in your brief."
        >
          <AssetDropzone assets={assets} onChange={setAssets} />
        </BriefSection>

        <BriefSection
          title="Extra notes / exact spelling"
          description="Optional — add exact wording, links or anything else."
        >
          <Textarea
            id="brief-notes"
            value={selection.notes}
            onChange={(event) =>
              updateSelection({ notes: event.target.value.slice(0, 1000) })
            }
            rows={3}
            maxLength={1000}
            placeholder="Exact spelling, links, taglines or anything else we should know."
            className="min-h-20 rounded-2xl px-4 py-3"
          />
        </BriefSection>

        <BriefSummaryPreview brief={brief} assetCount={assets.length} />
      </div>

      {!hasContent ? (
        <p
          role="status"
          className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium leading-relaxed text-amber-950"
        >
          Select at least one detail or add a note before creating your order.
        </p>
      ) : null}

      {briefTooLong ? (
        <p className="text-xs font-semibold text-red-700">
          Your brief is {brief.length} characters — the limit is 5,000.
        </p>
      ) : null}

      <div className="flex flex-col gap-3">
        <Button
          type="submit"
          variant="lime"
          size="lg"
          className="w-full rounded-full"
          disabled={!canSubmit || briefTooLong}
          aria-busy={isPending}
        >
          {isPending ? "Creating order…" : "Create order"}
        </Button>
        <Link
          href="/services"
          className={buttonClasses(
            "outline",
            "md",
            "w-full rounded-full",
          )}
        >
          Back to services
        </Link>
        <p className="text-center text-[11px] leading-relaxed text-neutral-500">
          First payment is by EFT. We send payment instructions on your order
          page after you submit this brief.
        </p>
      </div>
    </form>
  );
}
