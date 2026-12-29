import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Sign in | JUMP GRAPHICS",
};

function LoginFormSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="space-y-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-11 w-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-11 w-full" />
      </div>
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-4 w-48" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-md px-4 py-14 sm:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
        Client portal
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black">
        Sign in
      </h1>
      <p className="mt-3 text-base leading-relaxed text-neutral-600">
        Access your design orders and account details.
      </p>

      <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-lg shadow-neutral-900/5 sm:p-8">
        <Suspense fallback={<LoginFormSkeleton />}>
          <LoginForm />
        </Suspense>
      </div>
    </section>
  );
}
