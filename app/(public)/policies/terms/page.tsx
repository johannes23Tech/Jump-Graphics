import type { Metadata } from "next";
import Link from "next/link";

import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Terms of Service | JUMP GRAPHICS",
  description: `Terms of service information for ${brand.name}.`,
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
        Legal
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black sm:text-5xl">
        Terms of Service
      </h1>
      <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
        This page is a placeholder. The full terms of service for {brand.name}{" "}
        are being prepared and will be published here.
      </p>

      <div className="mt-8 space-y-6 rounded-xl border border-neutral-200 bg-white p-6 text-sm leading-relaxed text-neutral-700 shadow-sm sm:p-8">
        <p>
          Until the formal terms are published, orders placed through this site
          are subject to the pricing, revision and delivery details shown on the
          relevant service page and confirmed with our team.
        </p>
        <p>
          Payments are accepted by EFT only. A submitted proof of payment is a
          claim that is reviewed by our team and does not by itself mark an order
          as paid.
        </p>
        <p>
          If you have questions about these terms, please{" "}
          <Link
            href="/contact"
            className="font-semibold text-brand-black underline decoration-brand-gold underline-offset-4 transition-colors hover:text-brand-gold-dark"
          >
            contact us
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
