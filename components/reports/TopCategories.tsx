'use client';

import { useMemo } from 'react';
import Card from '@/components/ui/Card';
import CategoryIcon from '@/components/categories/CategoryIcon';
import { formatCurrency } from '@/lib/utils/currency';

/**
 * Data structure for category data in the TopCategories component
 */
export interface TopCategoryData {
  /** Unique identifier for the category */
  id: string;
  /** Display name of the category */
  categoryName: string;
  /** Icon name for the category (Lucide icon name) */
  iconName: string;
  /** Hex color code for the category (e.g., '#FF5733') */
  color: string;
  /** Total amount spent in this category */
  totalSpent: number;
  /** Percentage of total spending this category represents */
  percentage: number;
}

/**
 * Props for the TopCategories component
 */
export interface TopCategoriesProps {
  /** Array of category data to display in the ranked list */
  categoryData: TopCategoryData[];
  /** Maximum number of categories to display (default: 5, max: 10) */
  topN?: 5 | 10;
  /** Title for the component (default: 'Top Categories') */
  title?: string;
  /** Whether to show medal icons for top 3 (default: true) */
  showMedals?: boolean;
  /** Optional callback when add expense button is clicked in empty state */
  onAddExpense?: () => void;
}

/**
 * Medal colors for top 3 positions
 */
const MEDAL_COLORS = {
  1: { bg: 'bg-yellow-100', text: 'text-yellow-600', border: 'border-yellow-300', emoji: '🥇' },
  2: { bg: 'bg-gray-100', text: 'text-gray-500', border: 'border-gray-300', emoji: '🥈' },
  3: { bg: 'bg-amber-100', text: 'text-amber-600', border: 'border-amber-300', emoji: '🥉' },
} as const;

/**
 * Get rank indicator styling and content
 */
function getRankIndicator(
  rank: number,
  showMedals: boolean
): { className: string; content: React.ReactNode } {
  if (showMedals && rank >= 1 && rank <= 3) {
    const medal = MEDAL_COLORS[rank as 1 | 2 | 3];
    return {
      className: `w-8 h-8 rounded-full ${medal.bg} ${medal.border} border flex items-center justify-center text-sm font-bold`,
      content: <span role="img" aria-label={`Rank ${rank}`}>{medal.emoji}</span>,
    };
  }

  return {
    className: 'w-8 h-8 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center text-sm font-semibold text-gray-600',
    content: rank,
  };
}

/**
 * TopCategories component
 *
 * Displays a ranked list of top spending categories sorted by amount descending.
 * Each category shows its rank, icon, name, amount, and percentage of total spending.
 * Top 3 categories can optionally display medal indicators.
 *
 * @example
 * ```tsx
 * const categoryData = [
 *   { id: '1', categoryName: 'Food', iconName: 'Utensils', color: '#FF5733', totalSpent: 500, percentage: 50 },
 *   { id: '2', categoryName: 'Transport', iconName: 'Car', color: '#33FF57', totalSpent: 300, percentage: 30 },
 *   { id: '3', categoryName: 'Entertainment', iconName: 'Film', color: '#3357FF', totalSpent: 200, percentage: 20 },
 * ];
 *
 * <TopCategories
 *   categoryData={categoryData}
 *   topN={5}
 *   title="Top Spending Categories"
 *   showMedals={true}
 * />
 * ```
 */
export default function TopCategories({
  categoryData,
  topN = 5,
  title = 'Top Categories',
  showMedals = true,
  onAddExpense,
}: TopCategoriesProps): React.ReactElement {
  // Sort data by amount descending and take top N categories
  const sortedData = useMemo(() => {
    return [...categoryData]
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, topN);
  }, [categoryData, topN]);

  // Calculate total spending for display
  const totalSpending = useMemo(() => {
    return categoryData.reduce((sum, item) => sum + item.totalSpent, 0);
  }, [categoryData]);

  // Empty state when no data is provided
  if (!categoryData || categoryData.length === 0) {
    return (
      <Card padding="lg" shadow="md" rounded="lg">
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <svg
              className="w-8 h-8 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <p className="text-gray-500 text-sm font-medium">No category data available</p>
          <p className="text-gray-400 text-xs mt-1">Add expenses to see your top categories</p>
          {onAddExpense && (
            <button
              onClick={onAddExpense}
              className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Add Expense
            </button>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex flex-col space-y-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <div className="text-sm text-gray-500">
            {sortedData.length} of {categoryData.length} categories
          </div>
        </div>

        {/* Total Spending Summary */}
        <div className="pb-4 border-b border-gray-100">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Total Spending:</span>
            <span className="text-sm font-semibold text-gray-900">{formatCurrency(totalSpending)}</span>
          </div>
        </div>

        {/* Ranked Category List */}
        <div className="space-y-3">
          {sortedData.map((category, index) => {
            const rank = index + 1;
            const rankIndicator = getRankIndicator(rank, showMedals);

            return (
              <div
                key={category.id}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {/* Rank Indicator */}
                <div className={rankIndicator.className}>
                  {rankIndicator.content}
                </div>

                {/* Category Icon */}
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${category.color}20` }}
                >
                  <CategoryIcon
                    iconName={category.iconName}
                    color={category.color}
                    size={20}
                  />
                </div>

                {/* Category Name and Progress */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {category.categoryName}
                    </p>
                    <p className="text-sm font-semibold text-gray-900 ml-2">
                      {formatCurrency(category.totalSpent)}
                    </p>
                  </div>
                  {/* Progress Bar */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(category.percentage, 100)}%`,
                          backgroundColor: category.color,
                        }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 w-12 text-right">
                      {category.percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Show more indicator if there are more categories */}
        {categoryData.length > topN && (
          <div className="pt-2 text-center">
            <p className="text-xs text-gray-400">
              +{categoryData.length - topN} more categories
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
