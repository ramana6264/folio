import { z } from "zod";

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter at least 2 characters for your name.")
    .max(60, "Name must be 60 characters or fewer."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .max(100, "Password is too long."),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
});

export const bookStatusSchema = z.enum(["want_to_read", "reading", "completed"]);

export const createBookSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Every book deserves a title.")
    .max(160, "Title must be 160 characters or fewer."),
  author: z
    .string()
    .trim()
    .min(1, "Please include the author's name.")
    .max(120, "Author name must be 120 characters or fewer."),
  tags: z
    .array(
      z
        .string()
        .trim()
        .toLowerCase()
        .min(1)
        .max(28, "Tags must be 28 characters or fewer.")
    )
    .max(8, "You can add up to 8 tags per book.")
    .default([])
    .transform((list) => Array.from(new Set(list))),
  status: bookStatusSchema.default("want_to_read"),
  isFavorite: z.boolean().optional().default(false),
  notes: z
    .string()
    .trim()
    .max(600, "Notes must be 600 characters or fewer.")
    .optional()
    .default(""),
  coverHue: z.number().int().min(0).max(360).optional(),
});

export const updateBookSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title cannot be empty.")
      .max(160, "Title must be 160 characters or fewer.")
      .optional(),
    author: z
      .string()
      .trim()
      .min(1, "Author cannot be empty.")
      .max(120, "Author name must be 120 characters or fewer.")
      .optional(),
    tags: z
      .array(z.string().trim().toLowerCase().min(1).max(28))
      .max(8, "You can add up to 8 tags per book.")
      .transform((list) => Array.from(new Set(list)))
      .optional(),
    status: bookStatusSchema.optional(),
    isFavorite: z.boolean().optional(),
    notes: z.string().trim().max(600, "Notes must be 600 characters or fewer.").optional(),
    coverHue: z.number().int().min(0).max(360).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });
