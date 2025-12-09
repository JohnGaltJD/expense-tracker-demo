import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { successResponse, errorResponse, ErrorCode } from '@/lib/api-helpers';

/**
 * Route params type for dynamic [id] segment
 */
interface RouteParams {
  params: Promise<{ id: string }>;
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
 * GET /api/expenses/[id]
 * Fetches a single expense by ID with category relation
 *
 * @param _request - Next.js request object (unused)
 * @param context - Route context containing the expense ID parameter
 * @returns 200 with expense data on success
 * @returns 404 with NOT_FOUND if expense doesn't exist
 * @returns 500 with DATABASE_ERROR on unexpected errors
 */
export async function GET(
  _request: NextRequest,
  context: RouteParams
): Promise<ReturnType<typeof successResponse | typeof errorResponse>> {
  try {
    // Extract id from route params (Next.js 15 async params)
    const { id } = await context.params;

    // Fetch expense by ID with category relation
    const expense = await prisma.expense.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    // Return 404 if expense not found
    if (!expense) {
      return errorResponse(
        ErrorCode.NOT_FOUND,
        'Expense not found'
      );
    }

    // Transform expense to response format
    const formattedExpense: ExpenseWithCategory = {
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
    };

    // Return expense with 200 status
    return successResponse(formattedExpense, 200);
  } catch (error) {
    // Log unexpected errors to console
    console.error('Error fetching expense:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while fetching the expense'
    );
  }
}
