'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus } from 'lucide-react';
import ExpenseFilters from '@/components/expenses/ExpenseFilters';
import ExpenseList from '@/components/expenses/ExpenseList';
import Button from '@/components/ui/Button';
import type { CategoryOption } from '@/types/category';
import type { ExpenseFilters as ExpenseFiltersType, ExpenseWithCategory } from '@/types/expense';
import type { ExpenseListPagination } from '@/components/expenses/ExpenseList';

/**
 * Default page size for expense list
 */
const DEFAULT_PAGE_SIZE = 20;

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
 * API response type for expenses list
 */
interface ExpensesApiResponse {
  success: boolean;
  data?: ExpenseWithCategory[];
  pagination?: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
  error?: {
    code: string;
    message: string;
  };
}

/**
 * API response type for expense deletion
 */
interface DeleteApiResponse {
  success: boolean;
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
 * Loading skeleton for the expenses list
 */
function ExpensesListSkeleton(): React.JSX.Element {
  return (
    <div className="space-y-4 animate-pulse">
      {/* Filter skeleton */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="h-4 w-24 bg-gray-200 rounded" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="h-4 w-16 bg-gray-200 rounded mb-2" />
            <div className="h-10 w-full bg-gray-200 rounded" />
          </div>
          <div>
            <div className="h-4 w-20 bg-gray-200 rounded mb-2" />
            <div className="h-10 w-full bg-gray-200 rounded" />
          </div>
          <div>
            <div className="h-4 w-24 bg-gray-200 rounded mb-2" />
            <div className="h-10 w-full bg-gray-200 rounded" />
          </div>
          <div>
            <div className="h-4 w-20 bg-gray-200 rounded mb-2" />
            <div className="h-10 w-full bg-gray-200 rounded" />
          </div>
        </div>
      </div>
      {/* Expense items skeleton */}
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-gray-200 rounded-full" />
              <div>
                <div className="h-4 w-32 bg-gray-200 rounded mb-2" />
                <div className="h-3 w-20 bg-gray-200 rounded" />
              </div>
            </div>
            <div className="h-5 w-16 bg-gray-200 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Parse filter values from URL search params
 */
function parseFiltersFromParams(searchParams: URLSearchParams): ExpenseFiltersType {
  const categoryId = searchParams.get('categoryId') || undefined;
  const startDate = searchParams.get('startDate') || undefined;
  const endDate = searchParams.get('endDate') || undefined;
  const searchTerm = searchParams.get('search') || undefined;

  return {
    categoryId,
    startDate,
    endDate,
    searchTerm,
  };
}

/**
 * Parse pagination offset from URL search params
 */
function parseOffsetFromParams(searchParams: URLSearchParams): number {
  const offset = searchParams.get('offset');
  if (offset) {
    const parsed = parseInt(offset, 10);
    if (!isNaN(parsed) && parsed >= 0) {
      return parsed;
    }
  }
  return 0;
}

/**
 * Expenses page component - displays filtered, paginated list of expenses
 */
export default function ExpensesPage(): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Parse initial values from URL
  const initialFilters = parseFiltersFromParams(searchParams);
  const initialOffset = parseOffsetFromParams(searchParams);

  // State for categories
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  // State for expenses
  const [expenses, setExpenses] = useState<ExpenseWithCategory[]>([]);
  const [pagination, setPagination] = useState<ExpenseListPagination>({
    total: 0,
    limit: DEFAULT_PAGE_SIZE,
    offset: initialOffset,
    hasMore: false,
  });
  const [isLoadingExpenses, setIsLoadingExpenses] = useState(true);
  const [expensesError, setExpensesError] = useState<string | null>(null);

  // State for filters
  const [filters, setFilters] = useState<ExpenseFiltersType>(initialFilters);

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
   * Update URL query params based on current filters and pagination
   */
  const updateUrlParams = useCallback(
    (newFilters: ExpenseFiltersType, newOffset: number) => {
      const params = new URLSearchParams();

      if (newFilters.categoryId) {
        params.set('categoryId', newFilters.categoryId);
      }
      if (newFilters.startDate) {
        const dateStr = newFilters.startDate instanceof Date
          ? newFilters.startDate.toISOString().split('T')[0]
          : newFilters.startDate;
        params.set('startDate', dateStr);
      }
      if (newFilters.endDate) {
        const dateStr = newFilters.endDate instanceof Date
          ? newFilters.endDate.toISOString().split('T')[0]
          : newFilters.endDate;
        params.set('endDate', dateStr);
      }
      if (newFilters.searchTerm) {
        params.set('search', newFilters.searchTerm);
      }
      if (newOffset > 0) {
        params.set('offset', newOffset.toString());
      }

      const queryString = params.toString();
      const newUrl = queryString ? `/expenses?${queryString}` : '/expenses';
      router.push(newUrl, { scroll: false });
    },
    [router]
  );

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

  /**
   * Fetch expenses from API with current filters and pagination
   */
  const fetchExpenses = useCallback(
    async (currentFilters: ExpenseFiltersType, offset: number) => {
      try {
        setIsLoadingExpenses(true);
        setExpensesError(null);

        // Build query params
        const params = new URLSearchParams();
        params.set('limit', DEFAULT_PAGE_SIZE.toString());
        params.set('offset', offset.toString());

        if (currentFilters.categoryId) {
          params.set('categoryId', currentFilters.categoryId);
        }
        if (currentFilters.startDate) {
          const dateStr = currentFilters.startDate instanceof Date
            ? currentFilters.startDate.toISOString()
            : currentFilters.startDate;
          params.set('startDate', dateStr);
        }
        if (currentFilters.endDate) {
          const dateStr = currentFilters.endDate instanceof Date
            ? currentFilters.endDate.toISOString()
            : currentFilters.endDate;
          params.set('endDate', dateStr);
        }
        if (currentFilters.searchTerm) {
          params.set('search', currentFilters.searchTerm);
        }

        const response = await fetch(`/api/expenses?${params.toString()}`);
        const data: ExpensesApiResponse = await response.json();

        if (data.success && data.data && data.pagination) {
          setExpenses(data.data);
          setPagination(data.pagination);
        } else {
          setExpensesError(data.error?.message || 'Failed to fetch expenses');
        }
      } catch (err) {
        setExpensesError('Failed to fetch expenses. Please try again.');
        console.error('Error fetching expenses:', err);
      } finally {
        setIsLoadingExpenses(false);
      }
    },
    []
  );

  /**
   * Handle filter changes - reset to first page and fetch
   */
  const handleFilterChange = useCallback(
    (newFilters: ExpenseFiltersType) => {
      setFilters(newFilters);
      setPagination((prev) => ({ ...prev, offset: 0 }));
      updateUrlParams(newFilters, 0);
      fetchExpenses(newFilters, 0);
    },
    [updateUrlParams, fetchExpenses]
  );

  /**
   * Handle pagination changes
   */
  const handlePageChange = useCallback(
    (newOffset: number) => {
      setPagination((prev) => ({ ...prev, offset: newOffset }));
      updateUrlParams(filters, newOffset);
      fetchExpenses(filters, newOffset);
    },
    [filters, updateUrlParams, fetchExpenses]
  );

  /**
   * Handle expense deletion
   */
  const handleDelete = useCallback(
    async (expense: ExpenseWithCategory) => {
      try {
        const response = await fetch(`/api/expenses/${expense.id}`, {
          method: 'DELETE',
        });
        const data: DeleteApiResponse = await response.json();

        if (data.success) {
          showToast('success', 'Expense deleted successfully');
          // Refetch expenses after deletion
          fetchExpenses(filters, pagination.offset);
        } else {
          showToast('error', data.error?.message || 'Failed to delete expense');
        }
      } catch (err) {
        showToast('error', 'Failed to delete expense. Please try again.');
        console.error('Error deleting expense:', err);
      }
    },
    [filters, pagination.offset, fetchExpenses, showToast]
  );

  /**
   * Navigate to add expense page
   */
  const handleAddExpense = useCallback(() => {
    router.push('/expenses/new');
  }, [router]);

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Fetch expenses on mount and when filters/pagination change from URL
  useEffect(() => {
    fetchExpenses(initialFilters, initialOffset);
    // Only run on mount - subsequent updates handled by handlers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Determine overall loading state
  const isLoading = isLoadingCategories || isLoadingExpenses;

  // Determine if there is any error
  const hasError = categoriesError || expensesError;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage your expenses
          </p>
        </div>
        <Button
          onClick={handleAddExpense}
          className="self-start sm:self-auto"
        >
          <Plus size={20} className="mr-2" aria-hidden="true" />
          Add Expense
        </Button>
      </div>

      {/* Error State */}
      {hasError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800" role="alert">
          <p>{categoriesError || expensesError}</p>
          <button
            onClick={() => {
              if (categoriesError) fetchCategories();
              if (expensesError) fetchExpenses(filters, pagination.offset);
            }}
            className="mt-2 text-sm font-medium text-red-600 hover:text-red-500"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading State */}
      {isLoading && !hasError && <ExpensesListSkeleton />}

      {/* Main Content */}
      {!isLoading && !hasError && (
        <div className="space-y-6">
          {/* Filters */}
          <ExpenseFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            categories={categories}
          />

          {/* Expense List */}
          <ExpenseList
            expenses={expenses}
            pagination={pagination}
            onPageChange={handlePageChange}
            onDelete={handleDelete}
            onAddExpense={handleAddExpense}
          />
        </div>
      )}

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
