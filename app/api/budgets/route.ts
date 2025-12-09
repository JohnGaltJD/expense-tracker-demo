import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { format } from 'date-fns';
import { prisma } from '@/lib/db';
import { budgetSchema } from '@/lib/validations/budget';
import { successResponse, errorResponse, ErrorCode } from '@/lib/api-helpers';

/**
 * Response format for budget data
 */
interface BudgetResponse {
  id: string;
  month: string;
  totalBudget: number;
  createdAt: string;
}

/**
 * GET /api/budgets
 * Retrieves budget for a specified month
 *
 * @param request - Next.js request object with query parameters
 * @query month - Month in YYYY-MM format (default: current month)
 * @returns 200 with budget data if found
 * @returns 404 if no budget exists for the specified month
 * @returns 500 with DATABASE_ERROR on unexpected errors
 */
export async function GET(request: NextRequest): Promise<Response> {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Get month from query param, default to current month
    const monthParam = searchParams.get('month');
    const month = monthParam || format(new Date(), 'yyyy-MM');

    // Validate month format using regex
    const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/;
    if (!monthRegex.test(month)) {
      return errorResponse(
        ErrorCode.VALIDATION_ERROR,
        'Month must be in YYYY-MM format (e.g., 2024-01)',
        { field: 'month' }
      );
    }

    // Find budget for the specified month
    const budget = await prisma.budget.findFirst({
      where: { month },
    });

    if (!budget) {
      return errorResponse(
        ErrorCode.NOT_FOUND,
        `No budget found for month ${month}`,
        { field: 'month' }
      );
    }

    // Transform budget to response format
    const budgetResponse: BudgetResponse = {
      id: budget.id,
      month: budget.month,
      totalBudget: Number(budget.totalBudget),
      createdAt: budget.createdAt.toISOString(),
    };

    return successResponse(budgetResponse);
  } catch (error) {
    console.error('Error fetching budget:', error);
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while fetching the budget'
    );
  }
}

/**
 * POST /api/budgets
 * Creates or updates a budget for a specified month (upsert)
 *
 * @param request - Next.js request object containing budget data in body
 * @returns 201 with budget data on success
 * @returns 400 with VALIDATION_ERROR on invalid input
 * @returns 500 with DATABASE_ERROR on unexpected errors
 */
export async function POST(request: NextRequest): Promise<Response> {
  try {
    // Parse request body
    const body = await request.json();

    // Validate request body against schema
    const parseResult = budgetSchema.safeParse(body);

    if (!parseResult.success) {
      const firstError = parseResult.error.errors[0];
      const errorMessage = firstError?.message || 'Invalid input';
      const errorField = firstError?.path?.join('.') || undefined;

      return errorResponse(
        ErrorCode.VALIDATION_ERROR,
        errorMessage,
        errorField ? { field: errorField } : undefined
      );
    }

    const { month, totalBudget } = parseResult.data;

    // Check if budget already exists for this month
    const existingBudget = await prisma.budget.findFirst({
      where: { month },
    });

    let budget;

    if (existingBudget) {
      // Update existing budget
      budget = await prisma.budget.update({
        where: { id: existingBudget.id },
        data: {
          totalBudget: new Prisma.Decimal(totalBudget),
        },
      });
    } else {
      // Create new budget
      budget = await prisma.budget.create({
        data: {
          month,
          totalBudget: new Prisma.Decimal(totalBudget),
        },
      });
    }

    // Transform budget to response format
    const budgetResponse: BudgetResponse = {
      id: budget.id,
      month: budget.month,
      totalBudget: Number(budget.totalBudget),
      createdAt: budget.createdAt.toISOString(),
    };

    return successResponse(budgetResponse, 201);
  } catch (error) {
    console.error('Error creating/updating budget:', error);
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while saving the budget'
    );
  }
}
