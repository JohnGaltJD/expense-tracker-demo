import { NextRequest } from 'next/server';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addWeeks,
  parse,
  isValid,
  format,
  isBefore,
  max,
  min,
} from 'date-fns';
import { prisma } from '@/lib/db';
import { successResponse, errorResponse, ErrorCode } from '@/lib/api-helpers';

/**
 * Weekly breakdown data structure
 */
interface WeeklyBreakdown {
  weekNumber: number;
  startDate: string;
  endDate: string;
  totalSpent: number;
  expenseCount: number;
}

/**
 * Response format for GET /api/reports/monthly
 */
interface MonthlyReportResponse {
  month: string;
  totalSpent: number;
  expenseCount: number;
  averageExpense: number;
  weeklyBreakdown: WeeklyBreakdown[];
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
 * Calculates the weekly breakdown for a given month
 *
 * @param monthStart - Start of the month
 * @param monthEnd - End of the month
 * @returns Array of week date ranges within the month
 */
function getWeeksInMonth(
  monthStart: Date,
  monthEnd: Date
): Array<{ weekNumber: number; start: Date; end: Date }> {
  const weeks: Array<{ weekNumber: number; start: Date; end: Date }> = [];

  // Start with the first day of the month
  let currentDate = monthStart;
  let weekNumber = 1;

  while (isBefore(currentDate, monthEnd) || currentDate.getTime() === monthEnd.getTime()) {
    // Get the calendar week boundaries (Sunday to Saturday by default)
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 0 });

    // Clamp the week boundaries to the month boundaries
    const clampedStart = max([weekStart, monthStart]);
    const clampedEnd = min([weekEnd, monthEnd]);

    weeks.push({
      weekNumber,
      start: clampedStart,
      end: clampedEnd,
    });

    // Move to the next week
    currentDate = addWeeks(weekStart, 1);
    weekNumber++;

    // Safety check to prevent infinite loops
    if (weekNumber > 6) {
      break;
    }
  }

  return weeks;
}

/**
 * GET /api/reports/monthly
 * Calculates detailed monthly spending analysis with weekly breakdown
 *
 * @param request - Next.js request object with query parameters
 * @query month - Month in YYYY-MM format (optional, defaults to current month)
 * @returns 200 with {month, totalSpent, expenseCount, averageExpense, weeklyBreakdown}
 * @returns 400 with VALIDATION_ERROR for invalid month format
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

    // Get weekly breakdown structure
    const weeks = getWeeksInMonth(monthStart, monthEnd);

    // Calculate monthly aggregates using Prisma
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

    // Calculate total spent for the month
    const totalSpent = aggregateResult._sum.amount
      ? Number(aggregateResult._sum.amount)
      : 0;

    // Calculate average expense (avoid division by zero)
    const averageExpense = expenseCount > 0 ? totalSpent / expenseCount : 0;

    // Calculate weekly breakdown in parallel
    const weeklyBreakdownPromises = weeks.map(async (week) => {
      // Set end of day for inclusive range
      const weekEndOfDay = new Date(week.end);
      weekEndOfDay.setHours(23, 59, 59, 999);

      const [weekAggregate, weekCount] = await Promise.all([
        prisma.expense.aggregate({
          where: {
            date: {
              gte: week.start,
              lte: weekEndOfDay,
            },
          },
          _sum: {
            amount: true,
          },
        }),
        prisma.expense.count({
          where: {
            date: {
              gte: week.start,
              lte: weekEndOfDay,
            },
          },
        }),
      ]);

      const weekTotalSpent = weekAggregate._sum.amount
        ? Number(weekAggregate._sum.amount)
        : 0;

      return {
        weekNumber: week.weekNumber,
        startDate: format(week.start, 'yyyy-MM-dd'),
        endDate: format(week.end, 'yyyy-MM-dd'),
        totalSpent: weekTotalSpent,
        expenseCount: weekCount,
      };
    });

    const weeklyBreakdown = await Promise.all(weeklyBreakdownPromises);

    // Format the month for response
    const monthString = format(targetMonth, 'yyyy-MM');

    // Build response
    const response: MonthlyReportResponse = {
      month: monthString,
      totalSpent,
      expenseCount,
      averageExpense,
      weeklyBreakdown,
    };

    return successResponse(response, 200);
  } catch (error) {
    // Log unexpected errors to console
    console.error('Error calculating monthly report:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while calculating the monthly report'
    );
  }
}
