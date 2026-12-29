import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create an account | JUMP GRAPHICS",
};

export default function RegisterPage() {
  return (
    <section className="mx-auto max-w-md px-4 py-14 sm:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
        Client portal
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black">
        Create an account
      </h1>
      <p className="mt-3 text-base leading-relaxed text-neutral-600">
        Save your details and follow your design orders in one place.
      </p>

      <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-lg shadow-neutral-900/5 sm:p-8">
        <RegisterForm />
      </div>
    </section>
  );
}
