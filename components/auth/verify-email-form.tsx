"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialVerificationFormState } from "@/lib/verification/action-state";
import {
  resendVerificationOtp,
  verifyEmailOtp,
} from "@/lib/verification/actions";

type VerifyEmailFormProps = {
  initialEmail: string;
  sent?: boolean;
  next?: string;
};

export function VerifyEmailForm({
  initialEmail,
  sent = false,
  next = "",
}: VerifyEmailFormProps) {
  const [email, setEmail] = useState(initialEmail);
  const [token, setToken] = useState("");
  const [verifyState, verifyAction, verifyPending] = useActionState(
    verifyEmailOtp,
    initialVerificationFormState,
  );
  const [resendState, resendAction, resendPending] = useActionState(
    resendVerificationOtp,
    initialVerificationFormState,
  );
  const tokenRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (sent && tokenRef.current) {
      tokenRef.current.focus({ preventScroll: true });
    }
  }, [sent]);

  return (
    <div className="space-y-5">
      {sent && verifyState.status === "idle" && resendState.status === "idle" ? (
        <Alert variant="success">
          <AlertDescription>
            We&apos;ve sent a 6-digit verification code to your email. Enter it
            below to activate your account.
          </AlertDescription>
        </Alert>
      ) : null}

      {verifyState.status === "error" && verifyState.message ? (
        <Alert variant="danger">
          <AlertDescription>{verifyState.message}</AlertDescription>
        </Alert>
      ) : null}

      {verifyState.status === "success" && verifyState.message ? (
        <Alert variant="success">
          <AlertDescription>{verifyState.message}</AlertDescription>
        </Alert>
      ) : null}

      {resendState.status === "error" && resendState.message ? (
        <Alert variant="danger">
          <AlertDescription>{resendState.message}</AlertDescription>
        </Alert>
      ) : null}

      {resendState.status === "success" && resendState.message ? (
        <Alert variant="success">
          <AlertDescription>{resendState.message}</AlertDescription>
        </Alert>
      ) : null}

      <form action={verifyAction} className="space-y-5">
        <input type="hidden" name="next" value={next} />

        <div className="space-y-2">
          <Label htmlFor="verify-email">Email</Label>
          <Input
            id="verify-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="rounded-full px-4"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="verify-token">6-digit verification code</Label>
          <Input
            ref={tokenRef}
            id="verify-token"
            name="token"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{4,6}"
            maxLength={6}
            required
            value={token}
            onChange={(event) =>
              setToken(event.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="6-digit code"
            aria-describedby="verify-token-hint"
            className="h-13 rounded-full px-4 text-center text-lg font-black tracking-[0.35em] placeholder:text-sm placeholder:font-medium placeholder:tracking-normal"
          />
          <p
            id="verify-token-hint"
            className="text-xs leading-relaxed text-neutral-600"
          >
            Enter the code from your JUMP GRAPHICS verification email. You can
            also use the verification button in that email.
          </p>
        </div>

        <Button
          type="submit"
          variant="lime"
          size="md"
          className="w-full rounded-full"
          disabled={verifyPending}
          aria-busy={verifyPending}
        >
          {verifyPending ? "Verifying…" : "Verify email"}
        </Button>
      </form>

      <form action={resendAction} className="space-y-3">
        <input type="hidden" name="email" value={email} />
        <Button
          type="submit"
          variant="outline"
          size="md"
          className="w-full rounded-full"
          disabled={resendPending || email.trim().length === 0}
          aria-busy={resendPending}
        >
          {resendPending ? "Sending new code…" : "Send a new code"}
        </Button>
        <p className="text-center text-xs leading-relaxed text-neutral-600">
          Codes expire for your security. Check your spam folder if the email
          doesn&apos;t arrive.
        </p>
      </form>

      <p className="border-t border-neutral-100 pt-5 text-sm text-neutral-600">
        Already verified?{" "}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className="rounded-sm font-semibold text-brand-black underline decoration-brand-gold underline-offset-4 transition-colors hover:text-brand-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
