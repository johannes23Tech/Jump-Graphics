import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Enter a valid email address." }));

export const verifyEmailSchema = z.object({
  email: emailSchema,
  token: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, "Enter the 6-digit code from your email."),
});

export const resendVerificationSchema = z.object({
  email: emailSchema,
});
