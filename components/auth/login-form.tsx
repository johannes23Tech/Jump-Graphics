"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialAuthFormState } from "@/lib/auth/action-state";
import { signInWithPassword } from "@/lib/auth/actions";

export function LoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "";
  const confirmationError = searchParams.get("error") === "confirmation";
  const [state, formAction, isPending] = useActionState(
    signInWithPassword,
    initialAuthFormState,
  );
  const hasError = state.status === "error";

  return (
    <form action={formAction} className="space-y-5">
      {confirmationError && state.status === "idle" ? (
        <Alert variant="danger">
          <AlertDescription>
            That confirmation link is invalid or has expired. Try signing in, or
            register again if you still need to confirm your email.
          </AlertDescription>
        </Alert>
      ) : null}

      {state.status === "error" && state.message ? (
        <Alert variant="danger">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <input type="hidden" name="next" value={next} />

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={hasError || undefined}
          placeholder="you@example.com"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={hasError || undefined}
          placeholder="Enter your password"
        />
      </div>

      <Button
        type="submit"
        variant="gold"
        size="md"
        className="w-full"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? "Signing in…" : "Sign in"}
      </Button>

      <p className="border-t border-neutral-100 pt-5 text-sm text-neutral-600">
        New to the client portal?{" "}
        <Link
          href="/register"
          className="font-semibold text-brand-black underline decoration-brand-gold underline-offset-4 transition-colors hover:text-brand-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2 rounded-sm"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
