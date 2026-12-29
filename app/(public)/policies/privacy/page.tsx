import type { Metadata } from "next";
import Link from "next/link";

import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Privacy Policy | JUMP GRAPHICS",
  description: `Privacy policy information for ${brand.name}.`,
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
        Legal
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black sm:text-5xl">
        Privacy Policy
      </h1>
      <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
        This page is a placeholder. The full privacy policy for {brand.name} is
        being prepared and will be published here.
      </p>

      <div className="mt-8 space-y-6 rounded-xl border border-neutral-200 bg-white p-6 text-sm leading-relaxed text-neutral-700 shadow-sm sm:p-8">
        <p>
          We collect only the account and order information needed to deliver
          the design services you request. Customer account details are visible
          only to you and to authorized staff with the appropriate permissions.
        </p>
        <p>
          Payment proofs are stored privately and reviewed only by staff
          permitted to verify payments. We do not store card details.
        </p>
        <p>
          If you have questions about how your information is handled, please{" "}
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
