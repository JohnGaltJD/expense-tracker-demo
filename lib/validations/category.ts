import { z } from 'zod';

/**
 * Regex pattern for validating hex color codes
 * Matches both 3-digit (#RGB) and 6-digit (#RRGGBB) hex colors
 */
const HEX_COLOR_REGEX = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

/**
 * Zod schema for Category validation
 * Used for validating category data in both client forms and API routes
 */
export const categorySchema = z.object({
  /** Category name, max 50 characters */
  name: z
    .string({
      required_error: 'Category name is required',
      invalid_type_error: 'Category name must be a string',
    })
    .min(1, { message: 'Category name is required' })
    .max(50, { message: 'Category name must be 50 characters or less' }),

  /** Color in hex format (e.g., #FF5733 or #F53) */
  color: z
    .string({
      required_error: 'Color is required',
      invalid_type_error: 'Color must be a string',
    })
    .regex(HEX_COLOR_REGEX, {
      message: 'Color must be a valid hex color (e.g., #FF5733 or #F53)',
    }),

  /** Icon identifier string */
  icon: z
    .string({
      required_error: 'Icon is required',
      invalid_type_error: 'Icon must be a string',
    })
    .min(1, { message: 'Icon is required' }),

  /** Optional budget amount for this category, must be positive if provided */
  budget: z
    .number({ invalid_type_error: 'Budget must be a number' })
    .positive({ message: 'Budget must be a positive number' })
    .optional(),
});

/**
 * TypeScript type inferred from categorySchema
 * Use this type for type-safe category data handling
 */
export type Category = z.infer<typeof categorySchema>;

/**
 * Schema for creating a new category (same as base schema)
 */
export const createCategorySchema = categorySchema;

/**
 * TypeScript type for creating a new category
 */
export type CreateCategory = z.infer<typeof createCategorySchema>;

/**
 * Schema for updating a category (all fields optional)
 */
export const updateCategorySchema = categorySchema.partial();

/**
 * TypeScript type for updating a category
 */
export type UpdateCategory = z.infer<typeof updateCategorySchema>;
