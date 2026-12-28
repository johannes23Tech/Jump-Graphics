"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import type { AuthFormState } from "@/lib/auth/action-state";
import { safeNextPath } from "@/lib/auth/next-path";
import { loginSchema, registerSchema } from "@/lib/auth/schemas";
import { createClient } from "@/lib/supabase/server";

export async function signInWithPassword(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Check your sign-in details.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    if (error.status === 429) {
      return {
        status: "error",
        message: "Too many sign-in attempts. Please wait a moment and try again.",
      };
    }

    return {
      status: "error",
      message: "Incorrect email or password. Please try again.",
    };
  }

  redirect(safeNextPath(formData.get("next")));
}

export async function signUpWithPassword(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Check your registration details.",
    };
  }

  const requestHeaders = await headers();
  const origin =
    requestHeaders.get("origin") ??
    `${requestHeaders.get("x-forwarded-proto") ?? "http"}://${
      requestHeaders.get("host") ?? "localhost:3000"
    }`;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${origin}/auth/confirm?next=/account`,
    },
  });

  if (error) {
    if (
      error.code === "user_already_exists" ||
      error.message.toLowerCase().includes("already registered")
    ) {
      return {
        status: "error",
        message:
          "An account with this email already exists. Try signing in instead.",
      };
    }

    if (error.status === 429) {
      return {
        status: "error",
        message: "Too many attempts. Please wait a moment and try again.",
      };
    }

    return {
      status: "error",
      message: error.message || "Could not create your account. Please try again.",
    };
  }

  if (data.session) {
    redirect("/account");
  }

  return {
    status: "success",
    message:
      "Account created. Check your email to confirm your address, then sign in.",
  };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
