/**
 * Category Type Definitions
 *
 * TypeScript types complementing Prisma-generated types for categories.
 * These types are used for API responses, form data, and component props.
 */

import type { Category, Prisma } from "@prisma/client";

/**
 * Category with expense count included.
 * Used when displaying categories with their associated expense statistics.
 */
export type CategoryWithExpenseCount = Category & {
  _count: {
    expenses: number;
  };
};

/**
 * Category with full expense details.
 * Used when fetching a category with all its expenses.
 */
export type CategoryWithExpenses = Category & {
  expenses: Array<{
    id: string;
    amount: Prisma.Decimal;
    description: string;
    date: Date;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
  }>;
};

/**
 * Category with expense count and total amount.
 * Used for category summary/statistics display.
 */
export interface CategoryWithStats extends CategoryWithExpenseCount {
  totalExpenses?: number;
  budgetUsedPercentage?: number;
}

/**
 * Form data for creating a new category.
 * Omits auto-generated fields (id, createdAt).
 */
export interface CategoryFormData {
  name: string;
  color: string;
  icon: string;
  budget?: number | null;
}

/**
 * Form data for updating an existing category.
 * All fields are optional since partial updates are allowed.
 */
export interface CategoryUpdateFormData {
  name?: string;
  color?: string;
  icon?: string;
  budget?: number | null;
}

/**
 * Category option for select dropdowns.
 * Simplified type for form select components.
 */
export interface CategoryOption {
  id: string;
  name: string;
  color: string;
  icon: string;
}

/**
 * Category list item for display in lists/tables.
 * Includes computed fields for UI rendering.
 */
export interface CategoryListItem extends CategoryWithExpenseCount {
  formattedBudget: string | null;
}

/**
 * Filter options for querying categories.
 */
export interface CategoryFilters {
  searchTerm?: string;
  hasBudget?: boolean;
  hasExpenses?: boolean;
}

/**
 * Sort options for category queries.
 */
export interface CategorySortOptions {
  field: "name" | "createdAt" | "budget";
  direction: "asc" | "desc";
}

/**
 * Prisma input type for creating categories.
 * Re-exported for convenience.
 */
export type CategoryCreateInput = Prisma.CategoryCreateInput;

/**
 * Prisma input type for updating categories.
 * Re-exported for convenience.
 */
export type CategoryUpdateInput = Prisma.CategoryUpdateInput;

/**
 * Prisma where input for filtering categories.
 * Re-exported for convenience.
 */
export type CategoryWhereInput = Prisma.CategoryWhereInput;

/**
 * Prisma orderBy input for sorting categories.
 * Re-exported for convenience.
 */
export type CategoryOrderByInput = Prisma.CategoryOrderByWithRelationInput;
