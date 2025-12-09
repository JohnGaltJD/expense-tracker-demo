import { z } from 'zod';

/**
 * Regex pattern for validating YYYY-MM month format
 * Matches formats like 2024-01, 2025-12, etc.
 */
const MONTH_FORMAT_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * Zod schema for Budget validation
 * Used for validating budget data in both client forms and API routes
 */
export const budgetSchema = z.object({
  /** Month in YYYY-MM format (e.g., 2024-01) */
  month: z
    .string({
      required_error: 'Month is required',
      invalid_type_error: 'Month must be a string',
    })
    .regex(MONTH_FORMAT_REGEX, {
      message: 'Month must be in YYYY-MM format (e.g., 2024-01)',
    }),

  /** Total budget amount, must be a positive number */
  totalBudget: z
    .number({
      required_error: 'Total budget is required',
      invalid_type_error: 'Total budget must be a number',
    })
    .positive({ message: 'Total budget must be a positive number' }),
});

/**
 * TypeScript type inferred from budgetSchema
 * Use this type for type-safe budget data handling
 */
export type Budget = z.infer<typeof budgetSchema>;

/**
 * Schema for creating a new budget (same as base schema)
 */
export const createBudgetSchema = budgetSchema;

/**
 * TypeScript type for creating a new budget
 */
export type CreateBudget = z.infer<typeof createBudgetSchema>;

/**
 * Schema for updating a budget (all fields optional)
 */
export const updateBudgetSchema = budgetSchema.partial();

/**
 * TypeScript type for updating a budget
 */
export type UpdateBudget = z.infer<typeof updateBudgetSchema>;
