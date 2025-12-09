'use client';

import Card from '@/components/ui/Card';
import { formatCurrency } from '@/lib/utils/currency';

/**
 * Props for the SpendingSummary component
 */
export interface SpendingSummaryProps {
  /** Total amount spent this month */
  totalSpent: number;
  /** Number of expenses this month */
  expenseCount: number;
  /** Average expense amount */
  averageExpense: number;
}

/**
 * SpendingSummary dashboard card component
 *
 * Displays a summary of monthly spending including:
 * - Total spent (large, prominent)
 * - Expense count
 * - Average expense
 */
export default function SpendingSummary({
  totalSpent,
  expenseCount,
  averageExpense,
}: SpendingSummaryProps): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex flex-col space-y-4">
        {/* Label */}
        <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
          Total Spent This Month
        </p>

        {/* Total spent - large and prominent */}
        <p className="text-4xl sm:text-5xl font-bold text-gray-900">
          {formatCurrency(totalSpent)}
        </p>

        {/* Secondary stats - smaller text */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6 space-y-2 sm:space-y-0 pt-2 border-t border-gray-100">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Expenses:</span>
            <span className="text-sm font-semibold text-gray-700">
              {expenseCount}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Average:</span>
            <span className="text-sm font-semibold text-gray-700">
              {formatCurrency(averageExpense)}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
