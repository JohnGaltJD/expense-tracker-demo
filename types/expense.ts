/**
 * Expense Type Definitions
 *
 * TypeScript types complementing Prisma-generated types for expenses.
 * These types are used for API responses, form data, and component props.
 */

import type { Expense, Category, Prisma } from "@prisma/client";

/**
 * Expense with its related category included.
 * Used when fetching expenses with category data for display.
 */
export type ExpenseWithCategory = Expense & {
  category: Category;
};

/**
 * Form data for creating a new expense.
 * Omits auto-generated fields (id, createdAt, updatedAt).
 */
export interface ExpenseFormData {
  amount: number;
  description: string;
  categoryId: string;
  date: Date | string;
  notes?: string | null;
}

/**
 * Form data for updating an existing expense.
 * All fields are optional since partial updates are allowed.
 */
export interface ExpenseUpdateFormData {
  amount?: number;
  description?: string;
  categoryId?: string;
  date?: Date | string;
  notes?: string | null;
}

/**
 * Expense list item for display in lists/tables.
 * Includes computed/formatted fields for UI rendering.
 */
export interface ExpenseListItem extends ExpenseWithCategory {
  formattedAmount: string;
  formattedDate: string;
}

/**
 * Filter options for querying expenses.
 */
export interface ExpenseFilters {
  categoryId?: string;
  startDate?: Date | string;
  endDate?: Date | string;
  minAmount?: number;
  maxAmount?: number;
  searchTerm?: string;
}

/**
 * Sort options for expense queries.
 */
export interface ExpenseSortOptions {
  field: "date" | "amount" | "description" | "createdAt";
  direction: "asc" | "desc";
}

/**
 * Prisma input type for creating expenses.
 * Re-exported for convenience.
 */
export type ExpenseCreateInput = Prisma.ExpenseCreateInput;

/**
 * Prisma input type for updating expenses.
 * Re-exported for convenience.
 */
export type ExpenseUpdateInput = Prisma.ExpenseUpdateInput;

/**
 * Prisma where input for filtering expenses.
 * Re-exported for convenience.
 */
export type ExpenseWhereInput = Prisma.ExpenseWhereInput;

/**
 * Prisma orderBy input for sorting expenses.
 * Re-exported for convenience.
 */
export type ExpenseOrderByInput = Prisma.ExpenseOrderByWithRelationInput;
