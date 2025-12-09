import { NextRequest } from 'next/server';
import { startOfMonth, endOfMonth, parseISO, isValid } from 'date-fns';
import { prisma } from '@/lib/db';
import { successResponse, errorResponse, ErrorCode } from '@/lib/api-helpers';

/**
 * Response format for each category's spending data
 */
interface CategorySpending {
  categoryId: string;
  categoryName: string;
  color: string;
  icon: string;
  totalSpent: number;
  expenseCount: number;
  percentage: number;
}

/**
 * Parses and validates an ISO date string
 *
 * @param dateStr - Date string to validate (e.g., '2025-01-15')
 * @returns Valid Date object, or null if invalid
 */
function parseDateParam(dateStr: string): Date | null {
  try {
    const parsedDate = parseISO(dateStr);
    if (!isValid(parsedDate)) {
      return null;
    }
    return parsedDate;
  } catch {
    return null;
  }
}

/**
 * GET /api/reports/by-category
 * Calculates spending grouped by category
 *
 * @param request - Next.js request object with query parameters
 * @query startDate - Start date in ISO format (optional, defaults to start of current month)
 * @query endDate - End date in ISO format (optional, defaults to end of current month)
 * @returns 200 with array of {categoryId, categoryName, color, icon, totalSpent, expenseCount, percentage}
 * @returns 400 with VALIDATION_ERROR for invalid date formats
 * @returns 500 with DATABASE_ERROR on unexpected errors
 */
export async function GET(request: NextRequest): Promise<Response> {
  try {
    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const startDateParam = searchParams.get('startDate');
    const endDateParam = searchParams.get('endDate');

    // Determine the date range
    let startDate: Date;
    let endDate: Date;

    if (startDateParam) {
      const parsedStartDate = parseDateParam(startDateParam);
      if (!parsedStartDate) {
        return errorResponse(
          ErrorCode.VALIDATION_ERROR,
          'Invalid startDate format. Expected ISO date format (YYYY-MM-DD).',
          { field: 'startDate' }
        );
      }
      startDate = parsedStartDate;
    } else {
      // Default to start of current month
      startDate = startOfMonth(new Date());
    }

    if (endDateParam) {
      const parsedEndDate = parseDateParam(endDateParam);
      if (!parsedEndDate) {
        return errorResponse(
          ErrorCode.VALIDATION_ERROR,
          'Invalid endDate format. Expected ISO date format (YYYY-MM-DD).',
          { field: 'endDate' }
        );
      }
      endDate = parsedEndDate;
    } else {
      // Default to end of current month
      endDate = endOfMonth(new Date());
    }

    // Ensure startDate is not after endDate
    if (startDate > endDate) {
      return errorResponse(
        ErrorCode.VALIDATION_ERROR,
        'startDate cannot be after endDate.',
        { field: 'startDate' }
      );
    }

    // Set endDate to end of day for inclusive range
    const endDateEndOfDay = new Date(endDate);
    endDateEndOfDay.setHours(23, 59, 59, 999);

    // Use Prisma groupBy to calculate spending per category
    const groupedExpenses = await prisma.expense.groupBy({
      by: ['categoryId'],
      where: {
        date: {
          gte: startDate,
          lte: endDateEndOfDay,
        },
      },
      _sum: {
        amount: true,
      },
      _count: {
        _all: true,
      },
    });

    // Get all category details for the categories that have expenses
    const categoryIds = groupedExpenses.map((group) => group.categoryId);
    const categories = await prisma.category.findMany({
      where: {
        id: {
          in: categoryIds,
        },
      },
      select: {
        id: true,
        name: true,
        color: true,
        icon: true,
      },
    });

    // Create a map for quick category lookup
    const categoryMap = new Map(
      categories.map((cat) => [cat.id, cat])
    );

    // Calculate total spending for percentage calculation
    const totalSpending = groupedExpenses.reduce(
      (sum, group) => sum + (group._sum.amount ? Number(group._sum.amount) : 0),
      0
    );

    // Build the response array with category details
    const categorySpending: CategorySpending[] = groupedExpenses.map((group) => {
      const category = categoryMap.get(group.categoryId);
      const totalSpent = group._sum.amount ? Number(group._sum.amount) : 0;
      const expenseCount = group._count._all;
      const percentage = totalSpending > 0 ? (totalSpent / totalSpending) * 100 : 0;

      return {
        categoryId: group.categoryId,
        categoryName: category?.name || 'Unknown',
        color: category?.color || '#808080',
        icon: category?.icon || 'help-circle',
        totalSpent,
        expenseCount,
        percentage: Math.round(percentage * 100) / 100, // Round to 2 decimal places
      };
    });

    // Sort by totalSpent descending
    categorySpending.sort((a, b) => b.totalSpent - a.totalSpent);

    return successResponse(categorySpending, 200);
  } catch (error) {
    // Log unexpected errors to console
    console.error('Error calculating spending by category:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while calculating spending by category'
    );
  }
}
