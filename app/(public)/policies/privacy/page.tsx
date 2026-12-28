import type { Metadata } from "next";
import Link from "next/link";

import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Privacy Policy | JUMP GRAPHICS",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-24">
      <h1 className="text-4xl font-black tracking-tight">Privacy Policy</h1>
      <p className="mt-4 text-lg text-neutral-600">
        This page is a placeholder. The full privacy policy for {brand.parent}{" "}
        is being prepared and will be published here.
      </p>

      <div className="mt-10 space-y-6 text-sm leading-relaxed text-neutral-700">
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
