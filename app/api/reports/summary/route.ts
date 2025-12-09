import { NextRequest } from 'next/server';
import { startOfMonth, endOfMonth, parse, isValid, format } from 'date-fns';
import { prisma } from '@/lib/db';
import { successResponse, errorResponse, ErrorCode } from '@/lib/api-helpers';

/**
 * Response format for GET /api/reports/summary
 */
interface SummaryResponse {
  totalSpent: number;
  expenseCount: number;
  averageExpense: number;
  month: string;
}

/**
 * Validates and parses a month string in YYYY-MM format
 *
 * @param monthStr - Month string to validate (e.g., '2025-01')
 * @returns Valid Date object for the first day of the month, or null if invalid
 */
function parseMonthParam(monthStr: string): Date | null {
  // Validate format using regex: YYYY-MM
  const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/;
  if (!monthRegex.test(monthStr)) {
    return null;
  }

  // Parse the month string
  const parsedDate = parse(monthStr, 'yyyy-MM', new Date());

  if (!isValid(parsedDate)) {
    return null;
  }

  return parsedDate;
}

/**
 * GET /api/reports/summary
 * Calculates spending summary for a specified month
 *
 * @param request - Next.js request object with query parameters
 * @query month - Month in YYYY-MM format (optional, defaults to current month)
 * @returns 200 with {totalSpent, expenseCount, averageExpense, month}
 * @returns 500 with DATABASE_ERROR on unexpected errors
 */
export async function GET(request: NextRequest): Promise<Response> {
  try {
    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const monthParam = searchParams.get('month');

    // Determine the target month
    let targetMonth: Date;

    if (monthParam) {
      const parsedMonth = parseMonthParam(monthParam);
      if (!parsedMonth) {
        return errorResponse(
          ErrorCode.VALIDATION_ERROR,
          'Invalid month format. Expected YYYY-MM format.',
          { field: 'month' }
        );
      }
      targetMonth = parsedMonth;
    } else {
      // Default to current month
      targetMonth = new Date();
    }

    // Calculate the start and end of the month
    const monthStart = startOfMonth(targetMonth);
    const monthEnd = endOfMonth(targetMonth);

    // Use Prisma aggregate for efficient calculation
    const [aggregateResult, expenseCount] = await Promise.all([
      prisma.expense.aggregate({
        where: {
          date: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
        _sum: {
          amount: true,
        },
      }),
      prisma.expense.count({
        where: {
          date: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
      }),
    ]);

    // Calculate totals
    const totalSpent = aggregateResult._sum.amount
      ? Number(aggregateResult._sum.amount)
      : 0;

    // Calculate average (avoid division by zero)
    const averageExpense = expenseCount > 0 ? totalSpent / expenseCount : 0;

    // Format the month for response
    const monthString = format(targetMonth, 'yyyy-MM');

    // Build response
    const response: SummaryResponse = {
      totalSpent,
      expenseCount,
      averageExpense,
      month: monthString,
    };

    return successResponse(response, 200);
  } catch (error) {
    // Log unexpected errors to console
    console.error('Error calculating spending summary:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while calculating the spending summary'
    );
  }
}
