import { NextRequest } from 'next/server';
import {
  parse,
  isValid,
  format,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  addDays,
  addWeeks,
  addMonths,
  differenceInDays,
  differenceInMonths,
  isBefore,
  isAfter,
} from 'date-fns';
import { prisma } from '@/lib/db';
import { successResponse, errorResponse, ErrorCode } from '@/lib/api-helpers';

/**
 * Granularity options for spending trend
 */
type Granularity = 'day' | 'week' | 'month';

/**
 * Single data point in the spending trend
 */
interface TrendDataPoint {
  period: string;
  date: string;
  totalSpent: number;
  expenseCount: number;
}

/**
 * Response format for GET /api/reports/trend
 */
interface TrendReportResponse {
  startDate: string;
  endDate: string;
  granularity: Granularity;
  trend: TrendDataPoint[];
}

/**
 * Validates and parses a date string in YYYY-MM-DD format
 *
 * @param dateStr - Date string to validate
 * @returns Valid Date object, or null if invalid
 */
function parseDateParam(dateStr: string): Date | null {
  // Validate format using regex: YYYY-MM-DD
  const dateRegex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  if (!dateRegex.test(dateStr)) {
    return null;
  }

  // Parse the date string
  const parsedDate = parse(dateStr, 'yyyy-MM-dd', new Date());

  if (!isValid(parsedDate)) {
    return null;
  }

  return parsedDate;
}

/**
 * Determines the appropriate granularity based on the date range
 * - Daily for < 90 days
 * - Weekly for < 6 months (180 days)
 * - Monthly otherwise
 *
 * @param startDate - Start of range
 * @param endDate - End of range
 * @returns Appropriate granularity
 */
function determineAutoGranularity(startDate: Date, endDate: Date): Granularity {
  const daysDiff = differenceInDays(endDate, startDate);

  if (daysDiff < 90) {
    return 'day';
  }

  const monthsDiff = differenceInMonths(endDate, startDate);
  if (monthsDiff < 6) {
    return 'week';
  }

  return 'month';
}

/**
 * Validates if the granularity is valid
 *
 * @param value - Value to validate
 * @returns True if valid granularity
 */
function isValidGranularity(value: string): value is Granularity {
  return ['day', 'week', 'month'].includes(value);
}

/**
 * Generates period ranges based on granularity
 *
 * @param startDate - Start of the overall range
 * @param endDate - End of the overall range
 * @param granularity - Granularity for grouping
 * @returns Array of period ranges
 */
function generatePeriodRanges(
  startDate: Date,
  endDate: Date,
  granularity: Granularity
): Array<{ label: string; date: string; start: Date; end: Date }> {
  const periods: Array<{ label: string; date: string; start: Date; end: Date }> = [];

  let currentStart: Date;
  let periodCounter = 1;

  // Initialize based on granularity
  switch (granularity) {
    case 'day':
      currentStart = startOfDay(startDate);
      break;
    case 'week':
      currentStart = startOfWeek(startDate, { weekStartsOn: 0 });
      break;
    case 'month':
      currentStart = startOfMonth(startDate);
      break;
  }

  // Generate periods until we pass the end date
  while (!isAfter(currentStart, endDate)) {
    let periodEnd: Date;
    let nextStart: Date;
    let label: string;
    let dateStr: string;

    switch (granularity) {
      case 'day':
        periodEnd = endOfDay(currentStart);
        nextStart = addDays(currentStart, 1);
        label = format(currentStart, 'yyyy-MM-dd');
        dateStr = format(currentStart, 'yyyy-MM-dd');
        break;
      case 'week':
        periodEnd = endOfWeek(currentStart, { weekStartsOn: 0 });
        nextStart = addWeeks(currentStart, 1);
        label = `Week ${periodCounter}`;
        dateStr = format(currentStart, 'yyyy-MM-dd');
        break;
      case 'month':
        periodEnd = endOfMonth(currentStart);
        nextStart = addMonths(currentStart, 1);
        label = format(currentStart, 'yyyy-MM');
        dateStr = format(currentStart, 'yyyy-MM-dd');
        break;
    }

    // Clamp the period boundaries to the requested range
    const clampedStart = isBefore(currentStart, startDate) ? startDate : currentStart;
    const clampedEnd = isAfter(periodEnd, endDate) ? endDate : periodEnd;

    periods.push({
      label,
      date: dateStr,
      start: clampedStart,
      end: clampedEnd,
    });

    currentStart = nextStart;
    periodCounter++;

    // Safety check to prevent infinite loops
    if (periodCounter > 1000) {
      break;
    }
  }

  return periods;
}

/**
 * GET /api/reports/trend
 * Returns spending trend over time with configurable date range and granularity
 *
 * @param request - Next.js request object with query parameters
 * @query startDate - Start date in YYYY-MM-DD format (required)
 * @query endDate - End date in YYYY-MM-DD format (required)
 * @query granularity - Grouping: 'day' | 'week' | 'month' (optional, auto-determined based on range)
 * @returns 200 with {startDate, endDate, granularity, trend: [{period, date, totalSpent, expenseCount}]}
 * @returns 400 with VALIDATION_ERROR for invalid parameters
 * @returns 500 with DATABASE_ERROR on unexpected errors
 */
export async function GET(request: NextRequest): Promise<Response> {
  try {
    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const startDateParam = searchParams.get('startDate');
    const endDateParam = searchParams.get('endDate');
    const granularityParam = searchParams.get('granularity');

    // Validate required parameters
    if (!startDateParam) {
      return errorResponse(
        ErrorCode.VALIDATION_ERROR,
        'startDate is required. Expected YYYY-MM-DD format.',
        { field: 'startDate' }
      );
    }

    if (!endDateParam) {
      return errorResponse(
        ErrorCode.VALIDATION_ERROR,
        'endDate is required. Expected YYYY-MM-DD format.',
        { field: 'endDate' }
      );
    }

    // Parse and validate dates
    const startDate = parseDateParam(startDateParam);
    if (!startDate) {
      return errorResponse(
        ErrorCode.VALIDATION_ERROR,
        'Invalid startDate format. Expected YYYY-MM-DD format.',
        { field: 'startDate' }
      );
    }

    const endDate = parseDateParam(endDateParam);
    if (!endDate) {
      return errorResponse(
        ErrorCode.VALIDATION_ERROR,
        'Invalid endDate format. Expected YYYY-MM-DD format.',
        { field: 'endDate' }
      );
    }

    // Validate date range (startDate must be before or equal to endDate)
    if (isAfter(startDate, endDate)) {
      return errorResponse(
        ErrorCode.VALIDATION_ERROR,
        'startDate must be before or equal to endDate.',
        { field: 'startDate' }
      );
    }

    // Determine granularity
    let granularity: Granularity;

    if (granularityParam) {
      if (!isValidGranularity(granularityParam)) {
        return errorResponse(
          ErrorCode.VALIDATION_ERROR,
          'Invalid granularity. Must be one of: day, week, month.',
          { field: 'granularity' }
        );
      }
      granularity = granularityParam;
    } else {
      // Auto-determine granularity based on date range
      granularity = determineAutoGranularity(startDate, endDate);
    }

    // Generate period ranges
    const periodRanges = generatePeriodRanges(startDate, endDate, granularity);

    // Calculate aggregates for each period in parallel
    const trendPromises = periodRanges.map(async (period) => {
      // Set end of day for inclusive range
      const periodEndOfDay = new Date(period.end);
      periodEndOfDay.setHours(23, 59, 59, 999);

      const [aggregateResult, expenseCount] = await Promise.all([
        prisma.expense.aggregate({
          where: {
            date: {
              gte: period.start,
              lte: periodEndOfDay,
            },
          },
          _sum: {
            amount: true,
          },
        }),
        prisma.expense.count({
          where: {
            date: {
              gte: period.start,
              lte: periodEndOfDay,
            },
          },
        }),
      ]);

      const totalSpent = aggregateResult._sum.amount
        ? Number(aggregateResult._sum.amount)
        : 0;

      return {
        period: period.label,
        date: period.date,
        totalSpent,
        expenseCount,
      };
    });

    const trend = await Promise.all(trendPromises);

    // Build response
    const response: TrendReportResponse = {
      startDate: format(startDate, 'yyyy-MM-dd'),
      endDate: format(endDate, 'yyyy-MM-dd'),
      granularity,
      trend,
    };

    return successResponse(response, 200);
  } catch (error) {
    // Log unexpected errors to console
    console.error('Error calculating spending trend:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while calculating the spending trend'
    );
  }
}
