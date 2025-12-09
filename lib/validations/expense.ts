import { z } from 'zod';

/**
 * Zod schema for Expense validation
 * Used for validating expense data in both client forms and API routes
 */
export const expenseSchema = z.object({
  /** Amount in currency units, must be a positive number */
  amount: z
    .number({
      required_error: 'Amount is required',
      invalid_type_error: 'Amount must be a number',
    })
    .positive({ message: 'Amount must be a positive number' }),

  /** Description of the expense, max 200 characters */
  description: z
    .string({
      required_error: 'Description is required',
      invalid_type_error: 'Description must be a string',
    })
    .min(1, { message: 'Description is required' })
    .max(200, { message: 'Description must be 200 characters or less' }),

  /** Category ID in CUID format */
  categoryId: z
    .string({
      required_error: 'Category is required',
      invalid_type_error: 'Category ID must be a string',
    })
    .cuid({ message: 'Invalid category ID format' }),

  /** Date of the expense, coerced from string/number to Date */
  date: z.coerce.date({
    required_error: 'Date is required',
    invalid_type_error: 'Invalid date format',
  }),

  /** Optional notes about the expense, max 500 characters */
  notes: z
    .string({ invalid_type_error: 'Notes must be a string' })
    .max(500, { message: 'Notes must be 500 characters or less' })
    .optional(),
});

/**
 * TypeScript type inferred from expenseSchema
 * Use this type for type-safe expense data handling
 */
export type Expense = z.infer<typeof expenseSchema>;

/**
 * Schema for creating a new expense (same as base schema)
 */
export const createExpenseSchema = expenseSchema;

/**
 * TypeScript type for creating a new expense
 */
export type CreateExpense = z.infer<typeof createExpenseSchema>;

/**
 * Schema for updating an expense (all fields optional except id)
 */
export const updateExpenseSchema = expenseSchema.partial();

/**
 * TypeScript type for updating an expense
 */
export type UpdateExpense = z.infer<typeof updateExpenseSchema>;
