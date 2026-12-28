import type { Metadata } from "next";
import Link from "next/link";

import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Terms of Service | JUMP GRAPHICS",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-24">
      <h1 className="text-4xl font-black tracking-tight">Terms of Service</h1>
      <p className="mt-4 text-lg text-neutral-600">
        This page is a placeholder. The full terms of service for{" "}
        {brand.parent} are being prepared and will be published here.
      </p>

      <div className="mt-10 space-y-6 text-sm leading-relaxed text-neutral-700">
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
            className="font-medium text-brand-black underline decoration-brand-gold underline-offset-4 hover:text-brand-gold-dark"
          >
            contact us
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
