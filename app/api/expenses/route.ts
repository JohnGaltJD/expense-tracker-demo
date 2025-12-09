import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { startOfDay } from 'date-fns';
import { prisma } from '@/lib/db';
import { createExpenseSchema } from '@/lib/validations/expense';
import { successResponse, errorResponse, ErrorCode } from '@/lib/api-helpers';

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
