import { z } from "zod";

import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_TAGS,
} from "@/config/portfolio";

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

export const portfolioItemIdSchema = z
  .string()
  .trim()
  .regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    "Invalid portfolio item identifier.",
  );

export const portfolioItemSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Enter a title for the portfolio piece.")
    .max(90, "Title must be 90 characters or fewer."),
  category: z.enum(PORTFOLIO_CATEGORIES, {
    error: "Choose a portfolio category.",
  }),
  summary: z
    .string()
    .trim()
    .min(10, "Add a short summary of at least 10 characters.")
    .max(240, "Summary must be 240 characters or fewer."),
  altText: z
    .string()
    .trim()
    .min(5, "Describe the image for screen readers (at least 5 characters).")
    .max(240, "Alt text must be 240 characters or fewer."),
  tags: z
    .array(z.enum(PORTFOLIO_TAGS, { error: "Choose a valid tag." }))
    .max(PORTFOLIO_TAGS.length, "Choose up to three tags."),
  sortOrder: wholeNumberSchema("Sort order", 10000),
  isActive: z.boolean(),
});

export const portfolioVisibilitySchema = z.object({
  id: portfolioItemIdSchema,
  active: z.boolean(),
});
