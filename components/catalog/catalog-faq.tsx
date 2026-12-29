"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils/cn";

const FAQ_ITEMS = [
  {
    question: "How do EFT payments and proof of payment work?",
    answer:
      "Every order is paid by EFT — we never ask for card details. After you create your order, EFT payment instructions appear on your order page. Upload your proof of payment there so our team can verify it; uploading proof does not mark the order as paid until it is verified.",
  },
  {
    question: "How many revision rounds are included?",
    answer:
      "Every order snapshot includes the revisions shown on the service you choose — eligible standard orders include 2 revision rounds. If you need extra changes or a new direction, we will confirm any additional quote with you first.",
  },
  {
    question: "When will my design be delivered?",
    answer:
      "We confirm the timeline with you after your EFT payment has been verified. If you add an optional requested deadline to your brief, we will let you know whether we can meet it when we confirm the timeline.",
  },
  {
    question: "Can I send my own brief, logo or reference screenshots?",
    answer:
      "Yes. Use the guided brief builder to select what to include, add exact wording or links, and stage your logo, photos or reference screenshots. Filenames are compiled into your order brief, and we will follow up if we need original source files.",
  },
  {
    question: "How do I track my order?",
    answer:
      "Sign in to the client portal at /account to see your orders and status. Payment verification updates, delivered files and revision requests are all handled on your order page.",
  },
];

export function CatalogFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#E5E7EB] overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white">
      {FAQ_ITEMS.map((item, index) => {
        const open = openIndex === index;
        const panelId = `catalog-faq-panel-${index}`;
        return (
          <div key={item.question}>
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenIndex(open ? null : index)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#FAF8F3]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C49A1A] sm:px-6 sm:py-5"
              >
                <span className="text-sm font-black tracking-tight text-[#111827] sm:text-[15px]">
                  {item.question}
                </span>
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] text-[#111827] transition-[transform,background-color] duration-300",
                    open ? "rotate-180 bg-[#FAF8F3]" : "bg-white",
                  )}
                >
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              className={cn(
                "grid transition-[grid-template-rows] duration-300 ease-[var(--ease-editorial)]",
                open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-sm leading-relaxed text-neutral-600 sm:px-6">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
