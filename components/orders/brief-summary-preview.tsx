"use client";

import { FileText } from "lucide-react";

type BriefSummaryPreviewProps = {
  brief: string;
  assetCount: number;
};

const MAX_PREVIEW_CHARS = 5000;

export function BriefSummaryPreview({ brief, assetCount }: BriefSummaryPreviewProps) {
  return (
    <details className="group rounded-2xl border border-[#E5E7EB] bg-[#FAF8F3]/70">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs font-bold text-[#111827] transition-colors hover:bg-[#FAF8F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
        <span className="inline-flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#C49A1A]" aria-hidden="true" />
          Brief preview
          {assetCount > 0 ? (
            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-neutral-600 ring-1 ring-[#E5E7EB]">
              {assetCount} {assetCount === 1 ? "file" : "files"}
            </span>
          ) : null}
        </span>
        <span className="text-[11px] font-medium text-neutral-500">
          {brief.length}/{MAX_PREVIEW_CHARS} · {brief.length > 0 ? "Show" : "Empty"}
        </span>
      </summary>
      <div className="border-t border-[#E5E7EB] px-4 py-3">
        <pre className="max-h-52 overflow-auto whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-neutral-700">
          {brief || "Select a detail or add a note to build your brief."}
        </pre>
      </div>
    </details>
  );
}
