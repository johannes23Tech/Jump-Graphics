import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create an account | JUMP GRAPHICS",
};

export default function RegisterPage() {
  return (
    <section className="mx-auto max-w-md px-4 py-20 sm:py-24">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-gold-dark">
        Client portal
      </p>
      <h1 className="mt-2 text-4xl font-black tracking-tight text-brand-black">
        Create an account
      </h1>
      <p className="mt-3 text-neutral-600">
        Save your details and follow your design orders in one place.
      </p>

      <div className="mt-8 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <RegisterForm />
      </div>
    </section>
  );
}
