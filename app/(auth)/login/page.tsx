import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in | JUMP GRAPHICS",
};

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-md px-4 py-20 sm:py-24">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-gold-dark">
        Client portal
      </p>
      <h1 className="mt-2 text-4xl font-black tracking-tight text-brand-black">
        Sign in
      </h1>
      <p className="mt-3 text-neutral-600">
        Access your design orders and account details.
      </p>

      <div className="mt-8 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-500">Loading sign-in form…</p>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </section>
  );
}
