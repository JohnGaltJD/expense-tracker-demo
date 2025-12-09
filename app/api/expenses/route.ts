import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { startOfDay, parseISO, isValid } from 'date-fns';
import { prisma } from '@/lib/db';
import { createExpenseSchema } from '@/lib/validations/expense';
import { successResponse, errorResponse, ErrorCode } from '@/lib/api-helpers';

/**
 * Pagination metadata for list responses
 */
interface PaginationMeta {
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

/**
 * Response format for GET /api/expenses
 */
interface ExpenseListResponse {
  success: true;
  data: ExpenseWithCategory[];
  pagination: PaginationMeta;
}

/**
 * Expense with category relation for response
 */
interface ExpenseWithCategory {
  id: string;
  amount: number;
  description: string;
  categoryId: string;
  date: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  category: {
    id: string;
    name: string;
    color: string;
    icon: string;
    budget: number | null;
    createdAt: string;
  };
}

/**
 * GET /api/expenses
 * Retrieves expenses with filtering and pagination
 *
 * @param request - Next.js request object with query parameters
 * @query limit - Number of expenses to return (default: 20)
 * @query offset - Number of expenses to skip (default: 0)
 * @query startDate - Filter expenses from this date (inclusive, ISO 8601)
 * @query endDate - Filter expenses until this date (inclusive, ISO 8601)
 * @query categoryId - Filter by category ID
 * @query search - Search in description (case-insensitive contains)
 * @returns 200 with {success: true, data: [...], pagination: {...}}
 * @returns 500 with DATABASE_ERROR on unexpected errors
 */
export async function GET(request: NextRequest): Promise<Response> {
  try {
    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;

    // Parse pagination params with defaults
    const limit = Math.max(1, parseInt(searchParams.get('limit') || '20', 10));
    const offset = Math.max(0, parseInt(searchParams.get('offset') || '0', 10));

    // Parse filter params
    const startDateStr = searchParams.get('startDate');
    const endDateStr = searchParams.get('endDate');
    const categoryId = searchParams.get('categoryId');
    const search = searchParams.get('search');

    // Build Prisma where clause
    const where: Prisma.ExpenseWhereInput = {};

    // Date range filter
    if (startDateStr || endDateStr) {
      where.date = {};

      if (startDateStr) {
        const startDate = parseISO(startDateStr);
        if (isValid(startDate)) {
          where.date.gte = startOfDay(startDate);
        }
      }

      if (endDateStr) {
        const endDate = parseISO(endDateStr);
        if (isValid(endDate)) {
          // End of day for inclusive end date
          const endOfDay = new Date(endDate);
          endOfDay.setHours(23, 59, 59, 999);
          where.date.lte = endOfDay;
        }
      }
    }

    // Category filter
    if (categoryId) {
      where.categoryId = categoryId;
    }

    // Search filter (case-insensitive contains on description)
    // SQLite is case-insensitive by default for ASCII characters with LIKE
    if (search) {
      where.description = {
        contains: search,
      };
    }

    // Execute count and findMany in parallel for efficiency
    const [total, expenses] = await Promise.all([
      prisma.expense.count({ where }),
      prisma.expense.findMany({
        where,
        orderBy: [
          { date: 'desc' },
          { createdAt: 'desc' },
        ],
        skip: offset,
        take: limit,
        include: {
          category: true,
        },
      }),
    ]);

    // Calculate pagination metadata
    const hasMore = offset + expenses.length < total;

    // Transform expenses to response format
    const formattedExpenses: ExpenseWithCategory[] = expenses.map((expense) => ({
      id: expense.id,
      amount: Number(expense.amount),
      description: expense.description,
      categoryId: expense.categoryId,
      date: expense.date.toISOString(),
      notes: expense.notes,
      createdAt: expense.createdAt.toISOString(),
      updatedAt: expense.updatedAt.toISOString(),
      category: {
        id: expense.category.id,
        name: expense.category.name,
        color: expense.category.color,
        icon: expense.category.icon,
        budget: expense.category.budget ? Number(expense.category.budget) : null,
        createdAt: expense.category.createdAt.toISOString(),
      },
    }));

    // Build response with pagination
    const response: ExpenseListResponse = {
      success: true,
      data: formattedExpenses,
      pagination: {
        total,
        limit,
        offset,
        hasMore,
      },
    };

    return Response.json(response, { status: 200 });
  } catch (error) {
    // Log unexpected errors to console
    console.error('Error fetching expenses:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while fetching expenses'
    );
  }
}

/**
 * POST /api/expenses
 * Creates a new expense with validation
 *
 * @param request - Next.js request object containing expense data in body
 * @returns 201 with created expense (including category relation) on success
 * @returns 400 with VALIDATION_ERROR on invalid input
 * @returns 404 if categoryId doesn't exist
 * @returns 500 with DATABASE_ERROR on unexpected errors
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();

    // Validate request body against schema
    const parseResult = createExpenseSchema.safeParse(body);

    if (!parseResult.success) {
      // Get the first error for the message
      const firstError = parseResult.error.errors[0];
      const errorMessage = firstError?.message || 'Invalid input';
      const errorField = firstError?.path?.join('.') || undefined;

      return errorResponse(
        ErrorCode.VALIDATION_ERROR,
        errorMessage,
        errorField ? { field: errorField } : undefined
      );
    }

    const { amount, description, categoryId, date, notes } = parseResult.data;

    // Check if category exists before creating expense
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      return errorResponse(
        ErrorCode.NOT_FOUND,
        'Category not found',
        { field: 'categoryId' }
      );
    }

    // Normalize date to midnight UTC using startOfDay
    const normalizedDate = startOfDay(date);

    // Create expense in database
    const expense = await prisma.expense.create({
      data: {
        amount: new Prisma.Decimal(amount),
        description,
        categoryId,
        date: normalizedDate,
        notes: notes || null,
      },
      include: {
        category: true,
      },
    });

    // Return created expense with 201 status
    return successResponse(
      {
        id: expense.id,
        amount: Number(expense.amount),
        description: expense.description,
        categoryId: expense.categoryId,
        date: expense.date.toISOString(),
        notes: expense.notes,
        createdAt: expense.createdAt.toISOString(),
        updatedAt: expense.updatedAt.toISOString(),
        category: {
          id: expense.category.id,
          name: expense.category.name,
          color: expense.category.color,
          icon: expense.category.icon,
          budget: expense.category.budget ? Number(expense.category.budget) : null,
          createdAt: expense.category.createdAt.toISOString(),
        },
      },
      201
    );
  } catch (error) {
    // Handle Prisma foreign key constraint violation
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      // P2003 is the error code for foreign key constraint violation
      if (error.code === 'P2003') {
        return errorResponse(
          ErrorCode.NOT_FOUND,
          'Category not found',
          { field: 'categoryId' }
        );
      }
    }

    // Log unexpected errors to console
    console.error('Error creating expense:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while creating the expense'
    );
  }
}
