import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { startOfDay, parseISO, isValid, format } from 'date-fns';
import { prisma } from '@/lib/db';
import { errorResponse, ErrorCode } from '@/lib/api-helpers';
import { generateExpenseCSV, ExpenseWithCategory } from '@/lib/utils/csv';

/**
 * Maximum number of expenses allowed in a single CSV export
 */
const MAX_EXPORT_LIMIT = 1000;

/**
 * GET /api/exports/csv
 * Exports expenses as CSV with date range filtering
 *
 * @param request - Next.js request object with query parameters
 * @query startDate - Filter expenses from this date (inclusive, ISO 8601)
 * @query endDate - Filter expenses until this date (inclusive, ISO 8601)
 * @query includeAllFields - Include all fields including IDs and timestamps (boolean, default: false)
 * @returns CSV file with Content-Type: text/csv and Content-Disposition header
 * @returns 400 if date range invalid or result exceeds 1000 expenses
 * @returns 500 on database error
 */
export async function GET(request: NextRequest): Promise<Response> {
  try {
    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;

    const startDateStr = searchParams.get('startDate');
    const endDateStr = searchParams.get('endDate');
    const includeAllFieldsStr = searchParams.get('includeAllFields');

    // Parse includeAllFields boolean
    const includeAllFields = includeAllFieldsStr === 'true';

    // Validate and parse date parameters
    let startDate: Date | undefined;
    let endDate: Date | undefined;

    if (startDateStr) {
      const parsed = parseISO(startDateStr);
      if (!isValid(parsed)) {
        return errorResponse(
          ErrorCode.VALIDATION_ERROR,
          'Invalid startDate format. Use ISO 8601 format (YYYY-MM-DD).',
          { field: 'startDate' },
          400
        );
      }
      startDate = startOfDay(parsed);
    }

    if (endDateStr) {
      const parsed = parseISO(endDateStr);
      if (!isValid(parsed)) {
        return errorResponse(
          ErrorCode.VALIDATION_ERROR,
          'Invalid endDate format. Use ISO 8601 format (YYYY-MM-DD).',
          { field: 'endDate' },
          400
        );
      }
      endDate = parsed;
    }

    // Validate date range (startDate should not be after endDate)
    if (startDate && endDate && startDate > endDate) {
      return errorResponse(
        ErrorCode.VALIDATION_ERROR,
        'startDate cannot be after endDate.',
        { field: 'startDate' },
        400
      );
    }

    // Build Prisma where clause
    const where: Prisma.ExpenseWhereInput = {};

    if (startDate || endDate) {
      where.date = {};

      if (startDate) {
        where.date.gte = startDate;
      }

      if (endDate) {
        // End of day for inclusive end date
        const endOfDay = new Date(endDate);
        endOfDay.setHours(23, 59, 59, 999);
        where.date.lte = endOfDay;
      }
    }

    // Count expenses to check against limit
    const count = await prisma.expense.count({ where });

    if (count > MAX_EXPORT_LIMIT) {
      return errorResponse(
        ErrorCode.VALIDATION_ERROR,
        `Export exceeds maximum limit of ${MAX_EXPORT_LIMIT} expenses. Found ${count} expenses. Please narrow your date range.`,
        undefined,
        400
      );
    }

    // Fetch expenses with category included
    const expenses = await prisma.expense.findMany({
      where,
      orderBy: [
        { date: 'desc' },
        { createdAt: 'desc' },
      ],
      include: {
        category: true,
      },
    });

    // Transform expenses to match ExpenseWithCategory interface
    const formattedExpenses: ExpenseWithCategory[] = expenses.map((expense) => ({
      id: expense.id,
      amount: expense.amount,
      description: expense.description,
      categoryId: expense.categoryId,
      date: expense.date,
      notes: expense.notes,
      createdAt: expense.createdAt,
      updatedAt: expense.updatedAt,
      category: {
        id: expense.category.id,
        name: expense.category.name,
        color: expense.category.color,
        icon: expense.category.icon,
        budget: expense.category.budget,
        createdAt: expense.category.createdAt,
      },
    }));

    // Generate CSV content
    const csvContent = generateExpenseCSV(formattedExpenses, { includeAllFields });

    // Generate filename with current date
    const currentDate = format(new Date(), 'yyyy-MM-dd');
    const filename = `expenses-${currentDate}.csv`;

    // Return CSV response with appropriate headers
    return new Response(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename=${filename}`,
      },
    });
  } catch (error) {
    // Log unexpected errors to console
    console.error('Error exporting expenses to CSV:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while exporting expenses'
    );
  }
}
