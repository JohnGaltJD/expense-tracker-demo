import { NextResponse } from 'next/server';

/**
 * API Error Codes
 * Standard error codes for API responses
 */
export enum ErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  DATABASE_ERROR = 'DATABASE_ERROR',
  CONFLICT = 'CONFLICT',
}

/**
 * Success response payload type
 */
export interface SuccessResponse<T> {
  success: true;
  data: T;
}

/**
 * Error details type
 */
export interface ErrorDetails {
  field?: string;
  [key: string]: unknown;
}

/**
 * Error response payload type
 */
export interface ErrorResponsePayload {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: ErrorDetails;
  };
}

/**
 * Creates a standardized success response
 *
 * @template T - The type of the response data
 * @param data - The data to include in the response
 * @param status - HTTP status code (default: 200)
 * @returns NextResponse with standardized success format
 *
 * @example
 * // Return user data
 * return successResponse({ id: 1, name: 'John' });
 *
 * @example
 * // Return created resource with 201 status
 * return successResponse(newExpense, 201);
 */
export function successResponse<T>(
  data: T,
  status: number = 200
): NextResponse<SuccessResponse<T>> {
  const payload: SuccessResponse<T> = {
    success: true,
    data,
  };

  return NextResponse.json(payload, { status });
}

/**
 * Creates a standardized error response
 *
 * @param code - Error code from ErrorCode enum
 * @param message - Human-readable error message
 * @param details - Optional additional error details
 * @param status - HTTP status code (default: based on error code)
 * @returns NextResponse with standardized error format
 *
 * @example
 * // Validation error
 * return errorResponse(
 *   ErrorCode.VALIDATION_ERROR,
 *   'Invalid amount provided',
 *   { field: 'amount' },
 *   400
 * );
 *
 * @example
 * // Not found error
 * return errorResponse(ErrorCode.NOT_FOUND, 'Expense not found', undefined, 404);
 */
export function errorResponse(
  code: ErrorCode,
  message: string,
  details?: ErrorDetails,
  status?: number
): NextResponse<ErrorResponsePayload> {
  // Default status codes based on error code
  const defaultStatus = getDefaultStatusForErrorCode(code);
  const responseStatus = status ?? defaultStatus;

  const payload: ErrorResponsePayload = {
    success: false,
    error: {
      code,
      message,
      ...(details && { details }),
    },
  };

  return NextResponse.json(payload, { status: responseStatus });
}

/**
 * Gets the default HTTP status code for an error code
 *
 * @param code - Error code
 * @returns Default HTTP status code
 */
function getDefaultStatusForErrorCode(code: ErrorCode): number {
  switch (code) {
    case ErrorCode.VALIDATION_ERROR:
      return 400;
    case ErrorCode.NOT_FOUND:
      return 404;
    case ErrorCode.CONFLICT:
      return 409;
    case ErrorCode.DATABASE_ERROR:
      return 500;
    default:
      return 500;
  }
}
