"use client";

import { cn } from "@/lib/utils/cn";

type BriefChipGroupProps = {
  id: string;
  label: string;
  hint?: string;
  options: readonly string[];
  value: string | string[];
  multiple?: boolean;
  onChange: (next: string | string[]) => void;
};

export function BriefChipGroup({
  id,
  label,
  hint,
  options,
  value,
  multiple = false,
  onChange,
}: BriefChipGroupProps) {
  const selectedValues = Array.isArray(value) ? value : value ? [value] : [];

  function toggle(option: string) {
    if (multiple) {
      const current = selectedValues;
      onChange(
        current.includes(option)
          ? current.filter((item) => item !== option)
          : [...current, option],
      );
      return;
    }

    const current = selectedValues[0];
    onChange(current === option ? "" : option);
  }

  return (
    <fieldset className="min-w-0" aria-describedby={hint ? `${id}-hint` : undefined}>
      <legend className="text-[13px] font-bold text-[#111827]">{label}</legend>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs leading-relaxed text-neutral-600">
          {hint}
        </p>
      ) : null}
      <div className="mt-2.5 flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = selectedValues.includes(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(option)}
              className={cn(
                "inline-flex min-h-9 items-center justify-center rounded-full border px-3.5 py-1.5 text-xs font-semibold leading-tight transition-[background-color,border-color,color,transform,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2 active:scale-[0.97]",
                selected
                  ? "border-[#111827] bg-[#111827] text-white shadow-sm"
                  : "border-[#E5E7EB] bg-white text-[#374151] hover:border-[#C49A1A]/70 hover:bg-[#FAF8F3] hover:text-[#111827]",
              )}
            >
              {selected ? (
                <span
                  aria-hidden="true"
                  className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#8CE043]"
                />
              ) : null}
              {option}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
