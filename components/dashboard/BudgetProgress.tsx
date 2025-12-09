'use client';

import { formatCurrency } from '@/lib/utils/currency';

/**
 * Props for the BudgetProgress component
 */
export interface BudgetProgressProps {
  /** Display name of the category */
  categoryName: string;
  /** Amount spent in this category */
  spent: number;
  /** Budget amount for this category (null/undefined if no budget set) */
  budget: number | null | undefined;
  /** Color for the progress bar (hex code, e.g., '#FF5733') */
  color: string;
}

/**
 * Determines the status color based on budget usage percentage
 * - Green (< 80%): Normal spending
 * - Yellow (80-99%): Warning threshold
 * - Red (>= 100%): Over budget
 */
function getStatusColor(percentage: number): string {
  if (percentage >= 100) {
    return 'bg-red-500';
  }
  if (percentage >= 80) {
    return 'bg-yellow-500';
  }
  return 'bg-green-500';
}

/**
 * Warning icon SVG component - displayed when budget is at 80%+ but under 100%
 */
function WarningIcon(): React.ReactElement {
  return (
    <svg
      className="w-4 h-4 text-yellow-500 flex-shrink-0"
      fill="currentColor"
      viewBox="0 0 20 20"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/**
 * Alert icon SVG component - displayed when budget is at 100%+
 */
function AlertIcon(): React.ReactElement {
  return (
    <svg
      className="w-4 h-4 text-red-500 flex-shrink-0"
      fill="currentColor"
      viewBox="0 0 20 20"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/**
 * BudgetProgress component
 *
 * Displays a progress bar showing budget usage for a category.
 * Includes color coding based on spending level:
 * - Green (< 80%): Normal spending
 * - Yellow (80-99%): Warning, with warning icon
 * - Red (>= 100%): Over budget, with alert icon
 *
 * Handles edge cases:
 * - No budget set: Shows "N/A" instead of progress bar
 * - Zero budget: Prevents division by zero
 *
 * @example
 * <BudgetProgress
 *   categoryName="Food"
 *   spent={450}
 *   budget={500}
 *   color="#FF5733"
 * />
 */
export default function BudgetProgress({
  categoryName,
  spent,
  budget,
  color,
}: BudgetProgressProps): React.ReactElement {
  // Handle no budget set
  if (budget === null || budget === undefined) {
    return (
      <div className="w-full">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center space-x-2">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: color }}
              aria-hidden="true"
            />
            <span className="text-sm font-medium text-gray-700 truncate">
              {categoryName}
            </span>
          </div>
          <span className="text-sm text-gray-400">No budget set</span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-gray-300 rounded-full" style={{ width: '0%' }} />
        </div>
        <div className="flex justify-between mt-1 text-xs text-gray-500">
          <span>{formatCurrency(spent)} spent</span>
          <span>N/A</span>
        </div>
      </div>
    );
  }

  // Calculate percentage, preventing division by zero
  const percentage = budget > 0 ? (spent / budget) * 100 : (spent > 0 ? 100 : 0);

  // Cap the visual progress at 100% for the bar display
  const displayPercentage = Math.min(percentage, 100);

  // Determine status based on percentage
  const isWarning = percentage >= 80 && percentage < 100;
  const isOverBudget = percentage >= 100;

  // Get status color for the progress bar
  const statusColor = getStatusColor(percentage);

  return (
    <div className="w-full">
      {/* Header: Category name with color dot and icon */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center space-x-2 min-w-0">
          <div
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: color }}
            aria-hidden="true"
          />
          <span className="text-sm font-medium text-gray-700 truncate">
            {categoryName}
          </span>
          {isOverBudget && <AlertIcon />}
          {isWarning && <WarningIcon />}
        </div>
        <span className="text-sm font-semibold text-gray-900 flex-shrink-0 ml-2">
          {percentage.toFixed(0)}%
        </span>
      </div>

      {/* Progress bar */}
      <div
        className="w-full h-2 bg-gray-200 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${categoryName} budget: ${percentage.toFixed(0)}% used`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${statusColor}`}
          style={{ width: `${displayPercentage}%` }}
        />
      </div>

      {/* Footer: Spent / Budget amounts */}
      <div className="flex justify-between mt-1 text-xs text-gray-500">
        <span>
          <span className={isOverBudget ? 'text-red-600 font-medium' : ''}>
            {formatCurrency(spent)}
          </span>
          {' spent'}
        </span>
        <span>of {formatCurrency(budget)}</span>
      </div>
    </div>
  );
}
