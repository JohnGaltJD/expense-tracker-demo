import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { createCategorySchema } from '@/lib/validations/category';
import { successResponse, errorResponse, ErrorCode } from '@/lib/api-helpers';

/**
 * GET /api/categories
 * Retrieves all categories with expense counts
 *
 * @returns 200 with array of categories on success
 * @returns 500 with DATABASE_ERROR on unexpected errors
 */
export async function GET() {
  try {
    // Fetch all categories with expense counts, ordered by name ascending
    const categories = await prisma.category.findMany({
      orderBy: {
        name: 'asc',
      },
      include: {
        _count: {
          select: {
            expenses: true,
          },
        },
      },
    });

    // Transform categories to response format
    const formattedCategories = categories.map((category) => ({
      id: category.id,
      name: category.name,
      color: category.color,
      icon: category.icon,
      budget: category.budget ? Number(category.budget) : null,
      createdAt: category.createdAt.toISOString(),
      _count: {
        expenses: category._count.expenses,
      },
    }));

    return successResponse(formattedCategories);
  } catch (error) {
    // Log unexpected errors to console
    console.error('Error fetching categories:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while fetching categories'
    );
  }
}

/**
 * POST /api/categories
 * Creates a new category with validation
 *
 * @param request - Next.js request object containing category data in body
 * @returns 201 with created category on success
 * @returns 400 with VALIDATION_ERROR on invalid input
 * @returns 409 with CONFLICT on duplicate name
 * @returns 500 with DATABASE_ERROR on unexpected errors
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();

    // Validate request body against schema
    const parseResult = createCategorySchema.safeParse(body);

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

    const { name, color, icon, budget } = parseResult.data;

    // Create category in database
    const category = await prisma.category.create({
      data: {
        name,
        color,
        icon,
        budget: budget !== undefined ? new Prisma.Decimal(budget) : null,
      },
    });

    // Return created category with 201 status
    return successResponse(
      {
        id: category.id,
        name: category.name,
        color: category.color,
        icon: category.icon,
        budget: category.budget ? Number(category.budget) : null,
        createdAt: category.createdAt.toISOString(),
      },
      201
    );
  } catch (error) {
    // Handle Prisma unique constraint violation (duplicate name)
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      // P2002 is the error code for unique constraint violation
      if (error.code === 'P2002') {
        return errorResponse(
          ErrorCode.CONFLICT,
          'A category with this name already exists',
          { field: 'name' }
        );
      }
    }

    // Log unexpected errors to console
    console.error('Error creating category:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while creating the category'
    );
  }
}
