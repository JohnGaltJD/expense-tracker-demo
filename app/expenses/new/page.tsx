'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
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
        // Redirect to expenses list on success
        router.push('/expenses');
      } else {
        showToast('error', data.error?.message || 'Failed to create expense');
      }
    } catch (err) {
      showToast('error', 'Failed to create expense. Please try again.');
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

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
