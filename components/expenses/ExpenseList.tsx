'use client';

import { type ReactElement } from 'react';
import { ChevronLeft, ChevronRight, Receipt } from 'lucide-react';
import ExpenseListItem from '@/components/expenses/ExpenseListItem';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import type { ExpenseWithCategory } from '@/types/expense';

/**
 * Pagination state for the expense list
 */
export interface ExpenseListPagination {
  /** Total number of expenses matching current filters */
  total: number;
  /** Number of items per page */
  limit: number;
  /** Number of items to skip (offset-based pagination) */
  offset: number;
  /** Whether there are more items after the current page */
  hasMore: boolean;
}

/**
 * Props for the ExpenseList component
 */
export interface ExpenseListProps {
  /** Array of expenses to display with their related categories */
  expenses: ExpenseWithCategory[];
  /** Pagination state */
  pagination: ExpenseListPagination;
  /** Callback when page changes - receives the new offset */
  onPageChange: (offset: number) => void;
  /** Callback when delete is confirmed for an expense */
  onDelete: (expense: ExpenseWithCategory) => void | Promise<void>;
  /** Optional callback when add expense button is clicked in empty state */
  onAddExpense?: () => void;
  /** Optional className for the container */
  className?: string;
}

/**
 * Props for the EmptyState component
 */
interface EmptyStateProps {
  /** Optional callback when the CTA button is clicked */
  onAddExpense?: () => void;
}

/**
 * Empty state component displayed when no expenses match filters
 */
function EmptyState({ onAddExpense }: EmptyStateProps): ReactElement {
  return (
    <Card padding="lg" className="text-center">
      <div className="flex flex-col items-center gap-4 py-8">
        <div className="rounded-full bg-gray-100 p-4">
          <Receipt size={48} className="text-gray-400" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-lg font-medium text-gray-900">No expenses found</h3>
          <p className="mt-1 text-sm text-gray-500">
            No expenses match your current filters. Try adjusting your search criteria or add a new expense.
          </p>
        </div>
        {onAddExpense && (
          <Button variant="primary" onClick={onAddExpense}>
            Add Your First Expense
          </Button>
        )}
      </div>
    </Card>
  );
}

/**
 * Pagination controls component
 */
interface PaginationControlsProps {
  pagination: ExpenseListPagination;
  onPageChange: (offset: number) => void;
}

function PaginationControls({
  pagination,
  onPageChange,
}: PaginationControlsProps): ReactElement {
  const { total, limit, offset, hasMore } = pagination;

  // Calculate display values
  const startItem = total === 0 ? 0 : offset + 1;
  const endItem = Math.min(offset + limit, total);

  // Determine if buttons should be disabled
  const isFirstPage = offset === 0;
  const isLastPage = !hasMore;

  const handlePrevious = (): void => {
    const newOffset = Math.max(0, offset - limit);
    onPageChange(newOffset);
  };

  const handleNext = (): void => {
    onPageChange(offset + limit);
  };

  return (
    <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
      {/* Mobile pagination info */}
      <div className="flex flex-1 justify-between sm:hidden">
        <Button
          variant="secondary"
          size="sm"
          onClick={handlePrevious}
          disabled={isFirstPage}
          aria-label="Go to previous page"
        >
          Previous
        </Button>
        <span className="flex items-center text-sm text-gray-700">
          {startItem}-{endItem} of {total}
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleNext}
          disabled={isLastPage}
          aria-label="Go to next page"
        >
          Next
        </Button>
      </div>

      {/* Desktop pagination */}
      <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-700">
            Showing{' '}
            <span className="font-medium">{startItem}</span>
            {' '}-{' '}
            <span className="font-medium">{endItem}</span>
            {' '}of{' '}
            <span className="font-medium">{total}</span>
            {' '}results
          </p>
        </div>
        <div>
          <nav
            className="isolate inline-flex -space-x-px rounded-md shadow-sm"
            aria-label="Pagination"
          >
            <Button
              variant="secondary"
              size="sm"
              onClick={handlePrevious}
              disabled={isFirstPage}
              className="rounded-r-none"
              aria-label="Go to previous page"
            >
              <ChevronLeft size={16} className="mr-1" aria-hidden="true" />
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleNext}
              disabled={isLastPage}
              className="rounded-l-none border-l-0"
              aria-label="Go to next page"
            >
              Next
              <ChevronRight size={16} className="ml-1" aria-hidden="true" />
            </Button>
          </nav>
        </div>
      </div>
    </div>
  );
}

/**
 * ExpenseList component displays a paginated list of expenses.
 *
 * Features:
 * - Maps expenses array to ExpenseListItem components
 * - Pagination controls: Previous, Next, page info (showing X-Y of Z)
 * - Empty state when no expenses match filters
 * - Previous disabled on first page, Next disabled on last page
 *
 * @example
 * ```tsx
 * <ExpenseList
 *   expenses={expenses}
 *   pagination={{
 *     total: 100,
 *     limit: 10,
 *     offset: 0,
 *     hasMore: true,
 *   }}
 *   onPageChange={(offset) => fetchExpenses({ offset })}
 *   onDelete={async (expense) => {
 *     await deleteExpense(expense.id);
 *   }}
 * />
 * ```
 */
export default function ExpenseList({
  expenses,
  pagination,
  onPageChange,
  onDelete,
  onAddExpense,
  className = '',
}: ExpenseListProps): ReactElement {
  // Show empty state when no expenses
  if (expenses.length === 0) {
    return <EmptyState onAddExpense={onAddExpense} />;
  }

  return (
    <div className={className}>
      {/* Expense Items */}
      <div className="grid gap-4" role="list" aria-label="Expenses list">
        {expenses.map((expense) => (
          <div key={expense.id} role="listitem">
            <ExpenseListItem expense={expense} onDelete={onDelete} />
          </div>
        ))}
      </div>

      {/* Pagination Controls */}
      {pagination.total > 0 && (
        <div className="mt-4">
          <Card padding="none" shadow="sm">
            <PaginationControls
              pagination={pagination}
              onPageChange={onPageChange}
            />
          </Card>
        </div>
      )}
    </div>
  );
}
