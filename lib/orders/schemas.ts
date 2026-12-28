import { z } from "zod";

export const uuidSchema = z
  .string()
  .trim()
  .regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    "Invalid identifier.",
  );

const quantitySchema = z
  .string()
  .trim()
  .regex(/^\d+$/, "Quantity must be a whole number.")
  .transform(Number)
  .pipe(
    z
      .number()
      .int("Quantity must be a whole number.")
      .min(1, "Quantity must be at least 1.")
      .max(100, "Quantity cannot exceed 100."),
  );

const deadlineSchema = z
  .string()
  .trim()
  .optional()
  .default("")
  .refine((value) => {
    if (value === "") {
      return true;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const parsed = new Date(`${value}T00:00:00Z`);

    return (
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  }, "Enter a valid requested deadline.");

export const createOrderSchema = z.object({
  serviceId: uuidSchema,
  quantity: quantitySchema,
  brief: z
    .string()
    .trim()
    .min(10, "Brief must be at least 10 characters.")
    .max(5000, "Brief is too long."),
  deadline: deadlineSchema,
});

export const assignmentSchema = z.object({
  orderId: uuidSchema,
  designerId: uuidSchema,
});

export const deliverableUploadSchema = z.object({
  orderId: uuidSchema,
  note: z
    .string()
    .trim()
    .max(500, "Note is too long.")
    .optional()
    .default(""),
});

export const revisionRequestSchema = z.object({
  orderId: uuidSchema,
  message: z
    .string()
    .trim()
    .min(5, "Describe the revision in at least 5 characters.")
    .max(3000, "Revision request is too long."),
});
