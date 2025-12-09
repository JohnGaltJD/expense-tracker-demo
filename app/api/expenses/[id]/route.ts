import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { startOfDay } from 'date-fns';
import { prisma } from '@/lib/db';
import { expenseSchema } from '@/lib/validations/expense';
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

/**
 * PUT /api/expenses/[id]
 * Updates an existing expense by ID with validation
 *
 * @param request - Next.js request object containing expense data in body
 * @param context - Route context containing the expense ID parameter
 * @returns 200 with updated expense (including category relation) on success
 * @returns 400 with VALIDATION_ERROR on invalid input
 * @returns 404 with NOT_FOUND if expense doesn't exist
 * @returns 500 with DATABASE_ERROR on unexpected errors
 */
export async function PUT(
  request: NextRequest,
  context: RouteParams
): Promise<ReturnType<typeof successResponse | typeof errorResponse>> {
  try {
    // Extract id from route params (Next.js 15 async params)
    const { id } = await context.params;

    // Parse request body
    const body = await request.json();

    // Validate request body against schema
    const parseResult = expenseSchema.safeParse(body);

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

    // Check if expense exists before updating
    const existingExpense = await prisma.expense.findUnique({
      where: { id },
    });

    if (!existingExpense) {
      return errorResponse(
        ErrorCode.NOT_FOUND,
        'Expense not found'
      );
    }

    // Check if category exists before updating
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

    // Update expense in database
    const expense = await prisma.expense.update({
      where: { id },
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

    // Return updated expense with 200 status
    return successResponse(formattedExpense, 200);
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
      // P2025 is the error code for record not found (update on non-existent record)
      if (error.code === 'P2025') {
        return errorResponse(
          ErrorCode.NOT_FOUND,
          'Expense not found'
        );
      }
    }

    // Log unexpected errors to console
    console.error('Error updating expense:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while updating the expense'
    );
  }
}

/**
 * DELETE /api/expenses/[id]
 * Deletes an expense by ID
 *
 * @param _request - Next.js request object (unused)
 * @param context - Route context containing the expense ID parameter
 * @returns 204 on successful deletion (no content)
 * @returns 404 with NOT_FOUND if expense doesn't exist
 * @returns 500 on unexpected errors
 */
export async function DELETE(
  _request: NextRequest,
  context: RouteParams
): Promise<NextResponse> {
  try {
    // Extract id from route params (Next.js 15 async params)
    const { id } = await context.params;

    // Check if expense exists before deleting
    const existingExpense = await prisma.expense.findUnique({
      where: { id },
    });

    if (!existingExpense) {
      return errorResponse(
        ErrorCode.NOT_FOUND,
        'Expense not found'
      );
    }

    // Delete the expense
    await prisma.expense.delete({
      where: { id },
    });

    // Return 204 No Content on successful deletion
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    // Log unexpected errors to console
    console.error('Error deleting expense:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while deleting the expense'
    );
  }
}
