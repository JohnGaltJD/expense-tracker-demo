'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import ExpenseForm from '@/components/expenses/ExpenseForm';
import { toast } from '@/lib/utils/toast';
import type { CategoryOption } from '@/types/category';
import type { ExpenseFormData } from '@/types/expense';

/**
 * API response type for categories
 */
interface CategoriesApiResponse {
  success: boolean;
  data?: CategoryOption[];
  error?: {
    code: string;
    message: string;
  };
}

/**
 * API response type for expense creation
 */
interface ExpenseApiResponse {
  success: boolean;
  data?: {
    id: string;
    amount: number;
    description: string;
    categoryId: string;
    date: string;
    notes: string | null;
  };
  error?: {
    code: string;
    message: string;
  };
}

/**
 * Loading skeleton for the form
 */
function FormSkeleton(): React.JSX.Element {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Amount field skeleton */}
      <div>
        <div className="h-4 w-16 bg-gray-200 rounded mb-2" />
        <div className="h-10 w-full bg-gray-200 rounded" />
      </div>
      {/* Description field skeleton */}
      <div>
        <div className="h-4 w-24 bg-gray-200 rounded mb-2" />
        <div className="h-10 w-full bg-gray-200 rounded" />
      </div>
      {/* Category field skeleton */}
      <div>
        <div className="h-4 w-20 bg-gray-200 rounded mb-2" />
        <div className="h-10 w-full bg-gray-200 rounded" />
      </div>
      {/* Date field skeleton */}
      <div>
        <div className="h-4 w-12 bg-gray-200 rounded mb-2" />
        <div className="h-10 w-full bg-gray-200 rounded" />
      </div>
      {/* Notes field skeleton */}
      <div>
        <div className="h-4 w-14 bg-gray-200 rounded mb-2" />
        <div className="h-24 w-full bg-gray-200 rounded" />
      </div>
      {/* Buttons skeleton */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <div className="h-10 w-20 bg-gray-200 rounded" />
        <div className="h-10 w-32 bg-gray-200 rounded" />
      </div>
    </div>
  );
}

/**
 * New Expense page component
 * Allows users to create a new expense
 */
export default function NewExpensePage(): React.JSX.Element {
  const router = useRouter();

  // State for categories data
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  // State for form submission
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Fetch categories from API
   */
  const fetchCategories = useCallback(async () => {
    try {
      setIsLoadingCategories(true);
      setCategoriesError(null);

      const response = await fetch('/api/categories');
      const data: CategoriesApiResponse = await response.json();

      if (data.success && data.data) {
        // Map to CategoryOption format
        const categoryOptions: CategoryOption[] = data.data.map((cat) => ({
          id: cat.id,
          name: cat.name,
          color: cat.color,
          icon: cat.icon,
        }));
        setCategories(categoryOptions);
      } else {
        const errorMessage = data.error?.message || 'Failed to fetch categories';
        setCategoriesError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (err) {
      const errorMessage = 'Failed to fetch categories. Please try again.';
      setCategoriesError(errorMessage);
      toast.error(errorMessage);
      // Keep console.error for debugging purposes
      console.error('Error fetching categories:', err);
    } finally {
      setIsLoadingCategories(false);
    }
  }, []);

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  /**
   * Handle form submission - create new expense
   */
  const handleSubmit = async (formData: ExpenseFormData): Promise<void> => {
    try {
      setIsSubmitting(true);

      // Prepare the request body
      const requestBody = {
        amount: formData.amount,
        description: formData.description,
        categoryId: formData.categoryId,
        date: formData.date instanceof Date ? formData.date.toISOString() : formData.date,
        notes: formData.notes || undefined,
      };

      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data: ExpenseApiResponse = await response.json();

      if (data.success) {
        toast.success('Expense created successfully');
        // Redirect to expenses list on success
        router.push('/expenses');
      } else {
        toast.error(data.error?.message || 'Failed to create expense');
      }
    } catch (err) {
      toast.error('Failed to create expense. Please try again.');
      // Keep console.error for debugging purposes
      console.error('Error creating expense:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handle cancel - navigate back to expenses list
   */
  const handleCancel = useCallback(() => {
    router.push('/expenses');
  }, [router]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">New Expense</h1>
        <p className="mt-1 text-sm text-gray-500">
          Create a new expense entry
        </p>
      </div>

      {/* Error State for Categories */}
      {categoriesError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800" role="alert">
          <p>{categoriesError}</p>
          <button
            onClick={fetchCategories}
            className="mt-2 text-sm font-medium text-red-600 hover:text-red-500"
          >
            Try again
          </button>
        </div>
      )}

      {/* Form Container */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
        {/* Loading State */}
        {isLoadingCategories && <FormSkeleton />}

        {/* Expense Form */}
        {!isLoadingCategories && !categoriesError && (
          <ExpenseForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            categories={categories}
          />
        )}
      </div>
    </div>
  );
}
