"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialAuthFormState } from "@/lib/auth/action-state";
import { signUpWithPassword } from "@/lib/auth/actions";

export function RegisterForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [state, formAction, isPending] = useActionState(
    signUpWithPassword,
    initialAuthFormState,
  );
  const hasError = state.status === "error";
  const verifyHref = `/verify-email?email=${encodeURIComponent(email)}&sent=1`;

  useEffect(() => {
    if (state.status === "success" && state.message) {
      router.push(verifyHref);
    }
  }, [state, verifyHref, router]);

  return (
    <form action={formAction} className="space-y-5">
      {state.status === "error" && state.message ? (
        <Alert variant="danger">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      {state.status === "success" && state.message ? (
        <Alert variant="success">
          <AlertDescription>
            {state.message}{" "}
            <Link
              href={verifyHref}
              className="font-bold underline underline-offset-2"
            >
              Enter verification code
            </Link>
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          minLength={2}
          maxLength={100}
          aria-invalid={hasError || undefined}
          placeholder="Your full name"
          className="rounded-full px-4"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={hasError || undefined}
          placeholder="you@example.com"
          className="rounded-full px-4"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          aria-invalid={hasError || undefined}
          aria-describedby="password-hint"
          placeholder="At least 8 characters"
          className="rounded-full px-4"
        />
        <p id="password-hint" className="text-xs leading-relaxed text-neutral-600">
          Use at least 8 characters. We&apos;ll email you a 6-digit code to
          verify your address.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          aria-invalid={hasError || undefined}
          placeholder="Repeat your password"
          className="rounded-full px-4"
        />
      </div>

      <Button
        type="submit"
        variant="lime"
        size="md"
        className="w-full rounded-full"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? "Creating account…" : "Create account"}
      </Button>

      <p className="border-t border-neutral-100 pt-5 text-sm text-neutral-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="rounded-sm font-semibold text-brand-black underline decoration-brand-gold underline-offset-4 transition-colors hover:text-brand-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
