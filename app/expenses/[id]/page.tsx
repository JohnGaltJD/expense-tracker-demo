'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import ExpenseForm from '@/components/expenses/ExpenseForm';
import type { CategoryOption } from '@/types/category';
import type { ExpenseFormData } from '@/types/expense';

/**
 * Toast notification type
 */
interface Toast {
  id: string;
  type: 'success' | 'error';
  message: string;
}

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
 * API response type for expense fetch/update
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
  };
  error?: {
    code: string;
    message: string;
  };
}

/**
 * Toast notification component
 */
function ToastNotification({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }): React.JSX.Element {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div
      role="alert"
      className={`flex items-center justify-between gap-4 px-4 py-3 rounded-lg shadow-lg ${
        toast.type === 'success'
          ? 'bg-green-50 text-green-800 border border-green-200'
          : 'bg-red-50 text-red-800 border border-red-200'
      }`}
    >
      <span>{toast.message}</span>
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-gray-400 hover:text-gray-600"
        aria-label="Dismiss notification"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

/**
 * Toast container component
 */
function ToastContainer({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }): React.JSX.Element | null {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <ToastNotification key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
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
 * 404 Not Found component for expense
 */
function ExpenseNotFound(): React.JSX.Element {
  const router = useRouter();

  return (
    <div className="text-center py-12">
      <div className="text-gray-400 mb-4">
        <svg
          className="mx-auto h-12 w-12"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">Expense Not Found</h2>
      <p className="text-gray-500 mb-6">
        The expense you are looking for does not exist or has been deleted.
      </p>
      <button
        onClick={() => router.push('/expenses')}
        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
      >
        Back to Expenses
      </button>
    </div>
  );
}

/**
 * Edit Expense page component
 * Allows users to edit an existing expense
 */
export default function EditExpensePage(): React.JSX.Element {
  const router = useRouter();
  const params = useParams();
  const expenseId = params.id as string;

  // State for expense data
  const [expense, setExpense] = useState<ExpenseApiResponse['data'] | null>(null);
  const [isLoadingExpense, setIsLoadingExpense] = useState(true);
  const [expenseNotFound, setExpenseNotFound] = useState(false);
  const [expenseError, setExpenseError] = useState<string | null>(null);

  // State for categories data
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  // State for form submission
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State for toast notifications
  const [toasts, setToasts] = useState<Toast[]>([]);

  /**
   * Show a toast notification
   */
  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  /**
   * Dismiss a toast notification
   */
  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  /**
   * Fetch expense from API
   */
  const fetchExpense = useCallback(async () => {
    try {
      setIsLoadingExpense(true);
      setExpenseError(null);
      setExpenseNotFound(false);

      const response = await fetch(`/api/expenses/${expenseId}`);
      const data: ExpenseApiResponse = await response.json();

      if (data.success && data.data) {
        setExpense(data.data);
      } else if (data.error?.code === 'NOT_FOUND') {
        setExpenseNotFound(true);
      } else {
        setExpenseError(data.error?.message || 'Failed to fetch expense');
      }
    } catch (err) {
      setExpenseError('Failed to fetch expense. Please try again.');
      console.error('Error fetching expense:', err);
    } finally {
      setIsLoadingExpense(false);
    }
  }, [expenseId]);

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
        setCategoriesError(data.error?.message || 'Failed to fetch categories');
      }
    } catch (err) {
      setCategoriesError('Failed to fetch categories. Please try again.');
      console.error('Error fetching categories:', err);
    } finally {
      setIsLoadingCategories(false);
    }
  }, []);

  // Fetch expense and categories on mount
  useEffect(() => {
    fetchExpense();
    fetchCategories();
  }, [fetchExpense, fetchCategories]);

  /**
   * Handle form submission - update expense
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

      const response = await fetch(`/api/expenses/${expenseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data: ExpenseApiResponse = await response.json();

      if (data.success) {
        // Redirect to expenses list on success
        router.push('/expenses');
      } else {
        showToast('error', data.error?.message || 'Failed to update expense');
      }
    } catch (err) {
      showToast('error', 'Failed to update expense. Please try again.');
      console.error('Error updating expense:', err);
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

  /**
   * Convert expense data to form data format
   */
  const getInitialFormData = (): Partial<ExpenseFormData> | undefined => {
    if (!expense) return undefined;

    return {
      amount: expense.amount,
      description: expense.description,
      categoryId: expense.categoryId,
      date: new Date(expense.date),
      notes: expense.notes || undefined,
    };
  };

  // Calculate loading state
  const isLoading = isLoadingExpense || isLoadingCategories;

  // Calculate error state (not including 404)
  const hasError = (expenseError || categoriesError) && !expenseNotFound;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Expense</h1>
        <p className="mt-1 text-sm text-gray-500">
          Update expense details
        </p>
      </div>

      {/* 404 Not Found State */}
      {expenseNotFound && (
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
          <ExpenseNotFound />
        </div>
      )}

      {/* Error State */}
      {hasError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800" role="alert">
          <p>{expenseError || categoriesError}</p>
          <button
            onClick={() => {
              if (expenseError) fetchExpense();
              if (categoriesError) fetchCategories();
            }}
            className="mt-2 text-sm font-medium text-red-600 hover:text-red-500"
          >
            Try again
          </button>
        </div>
      )}

      {/* Form Container */}
      {!expenseNotFound && (
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
          {/* Loading State */}
          {isLoading && <FormSkeleton />}

          {/* Expense Form */}
          {!isLoading && !hasError && expense && (
            <ExpenseForm
              initialData={getInitialFormData()}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              categories={categories}
            />
          )}
        </div>
      )}

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
