'use client';

import Link from 'next/link';
import { Receipt, Plus, ArrowRight } from 'lucide-react';
import Card from '@/components/ui/Card';
import CategoryIcon from '@/components/categories/CategoryIcon';
import { formatCurrency } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/date';
import type { ExpenseWithCategory } from '@/types/expense';

/**
 * Props for the RecentExpenses component
 */
export interface RecentExpensesProps {
  /** Array of recent expenses (maximum 5) to display */
  expenses: ExpenseWithCategory[];
}

/**
 * Simplified expense list item for the dashboard
 * Shows essential info: description, category, amount, and date
 */
function RecentExpenseItem({
  expense,
}: {
  expense: ExpenseWithCategory;
}): React.ReactElement {
  const formattedAmount = formatCurrency(Number(expense.amount));
  const formattedDate = formatDate(expense.date);

  return (
    <Link
      href={`/expenses/${expense.id}`}
      className="flex items-center gap-4 p-3 -mx-3 rounded-lg hover:bg-gray-50 transition-colors group"
    >
      {/* Category Icon */}
      <div
        className="flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-lg"
        style={{ backgroundColor: `${expense.category.color}20` }}
      >
        <CategoryIcon
          iconName={expense.category.icon}
          color={expense.category.color}
          size={20}
        />
      </div>

      {/* Expense Info */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 truncate group-hover:text-primary transition-colors">
          {expense.description}
        </p>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
            style={{
              backgroundColor: `${expense.category.color}15`,
              color: expense.category.color,
            }}
          >
            {expense.category.name}
          </span>
          <span className="text-gray-300">|</span>
          <span>{formattedDate}</span>
        </div>
      </div>

      {/* Amount */}
      <span className="flex-shrink-0 font-semibold text-gray-900">
        {formattedAmount}
      </span>
    </Link>
  );
}

/**
 * Empty state component shown when there are no expenses
 */
function EmptyState(): React.ReactElement {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 mb-4">
        <Receipt size={28} className="text-gray-400" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-1">No expenses yet</h3>
      <p className="text-sm text-gray-500 mb-4">
        Start tracking your spending by adding your first expense.
      </p>
      <Link
        href="/expenses/new"
        className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
      >
        <Plus size={18} aria-hidden="true" />
        Add First Expense
      </Link>
    </div>
  );
}

/**
 * RecentExpenses dashboard component
 *
 * Displays up to 5 most recent expenses in a Card component.
 * Shows an empty state with CTA when no expenses exist.
 * Includes a "View All" link to navigate to /expenses.
 *
 * @example
 * ```tsx
 * <RecentExpenses expenses={recentExpenses} />
 * ```
 */
export default function RecentExpenses({
  expenses,
}: RecentExpensesProps): React.ReactElement {
  // Ensure we only display up to 5 expenses
  const displayExpenses = expenses.slice(0, 5);
  const hasExpenses = displayExpenses.length > 0;

  return (
    <Card padding="lg" shadow="md" rounded="lg">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Recent Expenses</h2>
        {hasExpenses && (
          <Link
            href="/expenses"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-700 transition-colors"
          >
            View All
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>

      {/* Content */}
      {hasExpenses ? (
        <div className="space-y-1">
          {displayExpenses.map((expense) => (
            <RecentExpenseItem key={expense.id} expense={expense} />
          ))}
        </div>
      ) : (
        <EmptyState />
      )}
    </Card>
  );
}
