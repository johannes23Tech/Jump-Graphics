"use client";

import { useActionState, useEffect, useRef } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_TAGS,
} from "@/config/portfolio";
import { initialPortfolioFormState } from "@/lib/portfolio/action-state";
import { uploadPortfolioItem } from "@/lib/portfolio/actions";
import {
  PORTFOLIO_IMAGE_ACCEPT,
  PORTFOLIO_IMAGE_MAX_BYTES,
} from "@/lib/portfolio/images";

const selectClasses =
  "flex h-11 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-brand-black shadow-xs transition-[border-color,box-shadow] duration-200 focus:border-brand-gold-dark focus:outline-none focus:ring-2 focus:ring-brand-gold/35 disabled:cursor-not-allowed disabled:opacity-50";

export function PortfolioUploadForm() {
  const [state, formAction, isPending] = useActionState(
    uploadPortfolioItem,
    initialPortfolioFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state]);

  const maxMegabytes = Math.round(PORTFOLIO_IMAGE_MAX_BYTES / (1024 * 1024));

  return (
    <form ref={formRef} action={formAction} className="space-y-6">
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
        <Label htmlFor="portfolio-image">Image</Label>
        <input
          id="portfolio-image"
          name="image"
          type="file"
          accept={PORTFOLIO_IMAGE_ACCEPT}
          required
          className="block w-full cursor-pointer rounded-lg border border-neutral-300 bg-white text-sm text-brand-black file:mr-4 file:border-0 file:bg-brand-surface file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-brand-black hover:file:bg-brand-muted focus:outline-none focus:ring-2 focus:ring-brand-gold/35"
        />
        <p className="text-xs leading-relaxed text-neutral-600">
          PNG, JPG or WebP up to {maxMegabytes} MB. Upload the highest-quality
          version you have — the whole image is shown without cropping.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="portfolio-title">Title</Label>
          <Input
            id="portfolio-title"
            name="title"
            type="text"
            maxLength={90}
            placeholder="e.g. Sunday Sermon Series"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="portfolio-category">Category</Label>
          <select
            id="portfolio-category"
            name="category"
            defaultValue={PORTFOLIO_CATEGORIES[0]}
            className={selectClasses}
            required
          >
            {PORTFOLIO_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="portfolio-summary">Summary</Label>
        <Textarea
          id="portfolio-summary"
          name="summary"
          rows={2}
          maxLength={240}
          placeholder="A short line describing the design and what it was for."
          required
        />
        <p className="text-xs text-neutral-600">Up to 240 characters.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="portfolio-alt">Image description (alt text)</Label>
        <Input
          id="portfolio-alt"
          name="altText"
          type="text"
          maxLength={240}
          placeholder="Describe the design for visitors using screen readers."
          required
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-brand-black">
          Tags <span className="font-normal text-neutral-600">(optional)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {PORTFOLIO_TAGS.map((tag) => (
            <label
              key={tag}
              className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-700 transition-colors hover:border-brand-gold has-[:checked]:border-brand-gold has-[:checked]:bg-brand-gold/10 has-[:checked]:text-brand-black"
            >
              <input
                type="checkbox"
                name="tags"
                value={tag}
                className="h-4 w-4 rounded border-neutral-300 accent-brand-gold"
              />
              {tag}
            </label>
          ))}
        </div>
        <p className="text-xs text-neutral-600">
          Tags power the secondary filter row on the homepage gallery.
        </p>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="portfolio-sort">Sort order</Label>
          <Input
            id="portfolio-sort"
            name="sortOrder"
            type="number"
            min={0}
            max={10000}
            step={1}
            defaultValue={0}
            required
          />
          <p className="text-xs text-neutral-600">
            Lower numbers appear first in the gallery.
          </p>
        </div>

        <div className="flex items-start gap-3 pt-1 sm:pt-7">
          <input
            id="portfolio-active"
            name="isActive"
            type="checkbox"
            defaultChecked
            className="mt-1 h-4 w-4 rounded border-neutral-300 accent-brand-gold"
          />
          <div>
            <Label htmlFor="portfolio-active">Show on homepage</Label>
            <p className="text-xs text-neutral-600">
              Untick to save it as hidden until you are ready to publish.
            </p>
          </div>
        </div>
      </div>

      <Button
        type="submit"
        variant="gold"
        size="md"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? "Uploading portfolio item…" : "Upload portfolio item"}
      </Button>
    </form>
  );
}
