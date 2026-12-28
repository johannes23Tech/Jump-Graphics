import { z } from "zod";

const phoneDigitsSchema = (label: string) =>
  z
    .string()
    .trim()
    .regex(/^\d{8,15}$/, `${label} must contain 8-15 digits, including country code.`);

export const businessSettingsSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(5, "Enter a contact phone number.")
    .max(40, "Phone number is too long."),
  phoneE164: phoneDigitsSchema("Phone number"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Enter a valid email address." })),
  whatsapp: phoneDigitsSchema("WhatsApp number"),
  instagram: z
    .string()
    .trim()
    .min(1, "Enter the Instagram handle.")
    .max(100, "Instagram handle is too long."),
  instagramUrl: z
    .string()
    .trim()
    .pipe(
      z.url({
        protocol: /^https?$/,
        error: "Enter a valid Instagram URL.",
      }),
    ),
});
