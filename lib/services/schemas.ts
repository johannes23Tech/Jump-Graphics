import { z } from "zod";

const priceSchema = z
  .string()
  .trim()
  .regex(/^\d{1,7}(\.\d{1,2})?$/, "Enter a price like 450 or 450.00.")
  .transform((value) => Math.round(Number(value) * 100));

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(
    z
      .string()
      .min(2, "Enter a short URL slug.")
      .max(80, "Slug is too long.")
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Use lowercase letters, numbers and single hyphens only.",
      ),
  );

const wholeNumberSchema = (label: string, max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, `${label} must be a whole number.`)
    .transform(Number)
    .pipe(
      z
        .number()
        .int(`${label} must be a whole number.`)
        .min(0, `${label} cannot be negative.`)
        .max(max, `${label} is too large.`),
    );

export const serviceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter a service name.")
    .max(120, "Service name is too long."),
  slug: slugSchema,
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(2000, "Description is too long."),
  price: priceSchema,
  revisionsIncluded: wholeNumberSchema("Revisions included", 50),
  sortOrder: wholeNumberSchema("Sort order", 10000),
  isActive: z.boolean(),
});
