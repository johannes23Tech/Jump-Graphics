"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { safeNextPath } from "@/lib/auth/next-path";
import { createClient } from "@/lib/supabase/server";
import type { VerificationFormState } from "@/lib/verification/action-state";
import {
  resendVerificationSchema,
  verifyEmailSchema,
} from "@/lib/verification/schemas";

async function getRequestOrigin() {
  const requestHeaders = await headers();
  return (
    requestHeaders.get("origin") ??
    `${requestHeaders.get("x-forwarded-proto") ?? "http"}://${
      requestHeaders.get("host") ?? "localhost:3000"
    }`
  );
}

/**
 * Verifies a new account with the 4-6 digit email OTP from Supabase Auth.
 * Tries the current `email` OTP type first, then the legacy `signup` type so
 * projects with older email templates keep working.
 */
export async function verifyEmailOtp(
  _previousState: VerificationFormState,
  formData: FormData,
): Promise<VerificationFormState> {
  const parsed = verifyEmailSchema.safeParse({
    email: formData.get("email"),
    token: formData.get("token"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Check your email and code and try again.",
    };
  }

  const next = safeNextPath(formData.get("next"));
  const supabase = await createClient();
  const tokenTypes = ["email", "signup"] as const;

  for (const type of tokenTypes) {
    const { error } = await supabase.auth.verifyOtp({
      email: parsed.data.email,
      token: parsed.data.token,
      type,
    });

    if (!error) {
      redirect(next);
    }

    if (error.status === 429) {
      return {
        status: "error",
        message: "Too many attempts. Please wait a moment and try again.",
      };
    }
  }

  return {
    status: "error",
    message:
      "That code is invalid or has expired. Request a new code and try again.",
  };
}

/**
 * Sends a fresh confirmation OTP/link for an unverified email address.
 */
export async function resendVerificationOtp(
  _previousState: VerificationFormState,
  formData: FormData,
): Promise<VerificationFormState> {
  const parsed = resendVerificationSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Enter a valid email address first.",
    };
  }

  const origin = await getRequestOrigin();
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${origin}/auth/confirm?next=/account`,
    },
  });

  if (error) {
    if (error.status === 429) {
      return {
        status: "error",
        message: "Too many requests. Please wait a moment before trying again.",
      };
    }

    if (/already confirmed|already verified/i.test(error.message)) {
      return {
        status: "error",
        message: "That email is already verified. Try signing in instead.",
      };
    }

    return {
      status: "success",
      message:
        "If that address still needs verification, a new 6-digit code is on its way. Check your inbox and spam folder.",
    };
  }

  return {
    status: "success",
    message:
      "A new 6-digit code is on its way. Check your inbox and spam folder.",
  };
}
