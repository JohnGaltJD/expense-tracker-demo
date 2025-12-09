import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { updateCategorySchema } from '@/lib/validations/category';
import { successResponse, errorResponse, ErrorCode } from '@/lib/api-helpers';

/**
 * Route params type for dynamic [id] segment
 */
interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * PUT /api/categories/[id]
 * Updates an existing category by ID with validation
 *
 * @param request - Next.js request object containing category data in body
 * @param context - Route context containing the category ID parameter
 * @returns 200 with updated category on success
 * @returns 400 with VALIDATION_ERROR on invalid input
 * @returns 404 with NOT_FOUND if category doesn't exist
 * @returns 409 with CONFLICT on duplicate name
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

    // Validate request body against update schema (all fields optional)
    const parseResult = updateCategorySchema.safeParse(body);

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

    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      return errorResponse(
        ErrorCode.NOT_FOUND,
        'Category not found'
      );
    }

    const { name, color, icon, budget } = parseResult.data;

    // Build update data object with only provided fields
    const updateData: Prisma.CategoryUpdateInput = {};

    if (name !== undefined) {
      updateData.name = name;
    }
    if (color !== undefined) {
      updateData.color = color;
    }
    if (icon !== undefined) {
      updateData.icon = icon;
    }
    if (budget !== undefined) {
      updateData.budget = new Prisma.Decimal(budget);
    }

    // Update category in database
    const category = await prisma.category.update({
      where: { id },
      data: updateData,
    });

    // Return updated category with 200 status
    return successResponse(
      {
        id: category.id,
        name: category.name,
        color: category.color,
        icon: category.icon,
        budget: category.budget ? Number(category.budget) : null,
        createdAt: category.createdAt.toISOString(),
      },
      200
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
    console.error('Error updating category:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while updating the category'
    );
  }
}

/**
 * DELETE /api/categories/[id]
 * Deletes a category by ID if no expenses are associated with it
 *
 * @param _request - Next.js request object (unused)
 * @param context - Route context containing the category ID parameter
 * @returns 204 on successful deletion (no content)
 * @returns 400 if category has associated expenses
 * @returns 404 with NOT_FOUND if category doesn't exist
 * @returns 500 on unexpected errors
 */
export async function DELETE(
  _request: NextRequest,
  context: RouteParams
): Promise<NextResponse> {
  try {
    // Extract id from route params (Next.js 15 async params)
    const { id } = await context.params;

    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      return errorResponse(
        ErrorCode.NOT_FOUND,
        'Category not found'
      );
    }

    // Count expenses associated with this category
    const expenseCount = await prisma.expense.count({
      where: { categoryId: id },
    });

    // Prevent deletion if expenses exist
    if (expenseCount > 0) {
      return errorResponse(
        ErrorCode.VALIDATION_ERROR,
        `Cannot delete category with ${expenseCount} expenses. Please reassign them first.`,
        undefined,
        400
      );
    }

    // Delete the category
    await prisma.category.delete({
      where: { id },
    });

    // Return 204 No Content on successful deletion
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    // Log unexpected errors to console
    console.error('Error deleting category:', error);

    // Return generic database error for unexpected errors
    return errorResponse(
      ErrorCode.DATABASE_ERROR,
      'An unexpected error occurred while deleting the category'
    );
  }
}
