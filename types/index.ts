/**
 * Types Index
 *
 * Re-exports all types from the types directory for convenient importing.
 *
 * @example
 * import { ExpenseWithCategory, ApiResponse, CategoryFormData } from '@/types';
 */

// Expense types
export type {
  ExpenseWithCategory,
  ExpenseFormData,
  ExpenseUpdateFormData,
  ExpenseListItem,
  ExpenseFilters,
  ExpenseSortOptions,
  ExpenseCreateInput,
  ExpenseUpdateInput,
  ExpenseWhereInput,
  ExpenseOrderByInput,
} from "./expense";

// Category types
export type {
  CategoryWithExpenseCount,
  CategoryWithExpenses,
  CategoryWithStats,
  CategoryFormData,
  CategoryUpdateFormData,
  CategoryOption,
  CategoryListItem,
  CategoryFilters,
  CategorySortOptions,
  CategoryCreateInput,
  CategoryUpdateInput,
  CategoryWhereInput,
  CategoryOrderByInput,
} from "./category";

// API types
export type {
  ApiError,
  PaginationMetadata,
  ApiResponse,
  PaginatedApiResponse,
  ListRequestOptions,
  HttpMethod,
  ApiRequestConfig,
  ValidationErrors,
  ValidationErrorResponse,
  SuccessResponse,
  ErrorResponse,
  HttpStatusCode,
} from "./api";

// API utilities
export { isSuccessResponse, isErrorResponse, HttpStatus } from "./api";
