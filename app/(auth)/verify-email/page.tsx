import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Verify your email | JUMP GRAPHICS",
  description:
    "Enter the 6-digit JUMP GRAPHICS verification code sent to your email to activate your client portal account.",
};

type VerifyEmailSearchParams = Promise<{
  email?: string;
  sent?: string;
  next?: string;
}>;

function VerifyEmailFormSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="space-y-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-11 w-full rounded-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-13 w-full rounded-full" />
        <Skeleton className="h-3 w-full" />
      </div>
      <Skeleton className="h-11 w-full rounded-full" />
      <Skeleton className="h-11 w-full rounded-full" />
    </div>
  );
}

async function VerifyEmailContent({
  searchParams,
}: {
  searchParams: VerifyEmailSearchParams;
}) {
  const params = await searchParams;
  const initialEmail =
    typeof params.email === "string" ? params.email.slice(0, 254) : "";
  const sent = params.sent === "1" || params.sent === "true";
  const next =
    typeof params.next === "string" &&
    params.next.startsWith("/") &&
    !params.next.startsWith("//")
      ? params.next
      : "";

  return <VerifyEmailForm initialEmail={initialEmail} sent={sent} next={next} />;
}

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: VerifyEmailSearchParams;
}) {
  return (
    <section className="mx-auto max-w-md px-4 py-14 sm:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
        Email verification
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black">
        Verify your email
      </h1>
      <p className="mt-3 text-base leading-relaxed text-neutral-600">
        Enter the 6-digit code we sent to your inbox to activate your JUMP
        GRAPHICS client portal account.
      </p>

      <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-lg shadow-neutral-900/5 sm:p-8">
        <Suspense fallback={<VerifyEmailFormSkeleton />}>
          <VerifyEmailContent searchParams={searchParams} />
        </Suspense>
      </div>

      <p className="mt-5 text-center text-xs leading-relaxed text-neutral-600">
        Need to start over?{" "}
        <Link
          href="/register"
          className="rounded-sm font-semibold text-brand-black underline decoration-brand-gold underline-offset-4 transition-colors hover:text-brand-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
        >
          Create a new account
        </Link>
      </p>
    </section>
  );
}
