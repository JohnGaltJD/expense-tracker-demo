/**
 * API Type Definitions
 *
 * TypeScript types for API responses, errors, and pagination.
 * These types standardize the structure of all API communications.
 */

/**
 * Standard API error type.
 * Provides consistent error structure across all API endpoints.
 */
export interface ApiError {
  message: string;
  code?: string;
  field?: string;
  details?: Record<string, unknown>;
}

/**
 * Pagination metadata for list responses.
 * Provides information about the current page and total records.
 */
export interface PaginationMetadata {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/**
 * Generic API response wrapper.
 * Provides a consistent structure for all API responses.
 *
 * @template T - The type of data returned in successful responses
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  message?: string;
  timestamp?: string;
}

/**
 * Paginated API response for list endpoints.
 * Extends the base ApiResponse with pagination metadata.
 *
 * @template T - The type of items in the data array
 */
export interface PaginatedApiResponse<T> extends ApiResponse<T[]> {
  pagination?: PaginationMetadata;
}

/**
 * API request options for list endpoints.
 * Provides standardized query parameters for pagination and sorting.
 */
export interface ListRequestOptions {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
}

/**
 * HTTP method types for API requests.
 */
export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/**
 * API request configuration.
 * Used for configuring fetch requests to the API.
 */
export interface ApiRequestConfig {
  method?: HttpMethod;
  headers?: Record<string, string>;
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
}

/**
 * Validation error for form submissions.
 * Maps field names to their error messages.
 */
export type ValidationErrors = Record<string, string | string[]>;

/**
 * API error response with validation errors.
 * Used when form validation fails on the server.
 */
export interface ValidationErrorResponse extends ApiResponse<never> {
  success: false;
  error: ApiError;
  validationErrors?: ValidationErrors;
}

/**
 * Success response helper type.
 * Ensures success is true and data is present.
 *
 * @template T - The type of data returned
 */
export interface SuccessResponse<T> extends ApiResponse<T> {
  success: true;
  data: T;
}

/**
 * Error response helper type.
 * Ensures success is false and error is present.
 */
export interface ErrorResponse extends ApiResponse<never> {
  success: false;
  error: ApiError;
}

/**
 * Type guard to check if a response is successful.
 *
 * @param response - The API response to check
 * @returns True if the response is successful
 */
export function isSuccessResponse<T>(
  response: ApiResponse<T>
): response is SuccessResponse<T> {
  return response.success === true && response.data !== undefined;
}

/**
 * Type guard to check if a response is an error.
 *
 * @param response - The API response to check
 * @returns True if the response is an error
 */
export function isErrorResponse<T>(
  response: ApiResponse<T>
): response is ErrorResponse {
  return response.success === false && response.error !== undefined;
}

/**
 * Common HTTP status codes used in API responses.
 */
export const HttpStatus = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export type HttpStatusCode = (typeof HttpStatus)[keyof typeof HttpStatus];
