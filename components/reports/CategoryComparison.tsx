'use client';

import { useMemo } from 'react';
import Card from '@/components/ui/Card';
import BarChart, { type BarChartDataPoint } from '@/components/charts/BarChart';
import { formatCurrency } from '@/lib/utils/currency';

/**
 * Data structure for category comparison data
 */
export interface CategoryComparisonData {
  /** Unique identifier for the category */
  id: string;
  /** Display name of the category */
  categoryName: string;
  /** Hex color code for the category (e.g., '#FF5733') */
  color: string;
  /** Total amount spent in this category */
  totalSpent: number;
}

/**
 * Chart data point with color information
 */
interface ChartDataPoint extends BarChartDataPoint {
  categoryName: string;
  totalSpent: number;
  color: string;
}

/**
 * Props for the CategoryComparison component
 */
export interface CategoryComparisonProps {
  /** Array of category data to display in the bar chart */
  categoryData: CategoryComparisonData[];
  /** Maximum number of categories to display (default: 10) */
  topN?: number;
  /** Title for the component (default: 'Category Comparison') */
  title?: string;
  /** Height of the chart in pixels (default: 350) */
  chartHeight?: number;
  /** Optional callback when add expense button is clicked in empty state */
  onAddExpense?: () => void;
}

/**
 * Custom tooltip formatter for the bar chart
 * Formats the amount as currency and provides a friendly name
 */
function tooltipFormatter(value: number, name: string): [string, string] {
  return [formatCurrency(value), name === 'totalSpent' ? 'Spent' : name];
}

/**
 * Y-axis tick formatter for currency
 * Formats large values with K/M suffixes for readability
 */
function yTickFormatter(value: number): string {
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(1)}K`;
  }
  return `$${value}`;
}

/**
 * X-axis tick formatter
 * Truncates long category names for readability
 */
function xTickFormatter(value: string | number): string {
  const stringValue = String(value);
  if (stringValue.length > 12) {
    return stringValue.slice(0, 10) + '...';
  }
  return stringValue;
}

/**
 * CategoryComparison component
 *
 * Displays a horizontal bar chart comparing spending across categories.
 * Categories are sorted by amount in descending order, and only the top N
 * categories are displayed (default 10). Each bar is colored according to
 * the category's color property.
 *
 * @example
 * ```tsx
 * const categoryData = [
 *   { id: '1', categoryName: 'Food', color: '#FF5733', totalSpent: 500 },
 *   { id: '2', categoryName: 'Transport', color: '#33FF57', totalSpent: 300 },
 *   { id: '3', categoryName: 'Entertainment', color: '#3357FF', totalSpent: 200 },
 * ];
 *
 * <CategoryComparison
 *   categoryData={categoryData}
 *   topN={10}
 *   title="Category Comparison"
 * />
 * ```
 */
export default function CategoryComparison({
  categoryData,
  topN = 10,
  title = 'Category Comparison',
  chartHeight = 350,
  onAddExpense,
}: CategoryComparisonProps): React.ReactElement {
  // Sort data by amount descending and take top N categories
  const sortedData = useMemo(() => {
    return [...categoryData]
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, topN);
  }, [categoryData, topN]);

  // Transform data for the BarChart component (needs to match BarChartDataPoint interface)
  const chartData = useMemo((): ChartDataPoint[] => {
    return sortedData.map((item) => ({
      categoryName: item.categoryName,
      totalSpent: item.totalSpent,
      color: item.color,
    }));
  }, [sortedData]);

  // Build a color map for the bar chart
  const colorMap = useMemo(() => {
    const map: Record<string, string> = {};
    sortedData.forEach((item) => {
      map[item.categoryName] = item.color;
    });
    return map;
  }, [sortedData]);

  // Color function for the bar chart
  // Returns the category's color based on the data entry
  const getBarColor = (entry: { [key: string]: string | number }, _index: number): string => {
    const categoryName = entry.categoryName;
    if (typeof categoryName === 'string' && colorMap[categoryName]) {
      return colorMap[categoryName];
    }
    // Fallback color if not found
    return '#2563eb';
  };

  // Calculate total spending for display
  const totalSpending = useMemo(() => {
    return sortedData.reduce((sum, item) => sum + item.totalSpent, 0);
  }, [sortedData]);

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
          <p className="text-gray-400 text-xs mt-1">Add expenses to see category comparisons</p>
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
            Showing top {Math.min(topN, sortedData.length)} of {categoryData.length} categories
          </div>
        </div>

        {/* Summary Stats */}
        <div className="flex flex-wrap gap-4 pb-4 border-b border-gray-100">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Total:</span>
            <span className="text-sm font-semibold text-gray-900">{formatCurrency(totalSpending)}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Categories:</span>
            <span className="text-sm font-semibold text-gray-900">{sortedData.length}</span>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="pt-2">
          <BarChart
            data={chartData}
            xKey="categoryName"
            yKey="totalSpent"
            height={chartHeight}
            colors={getBarColor}
            showGrid={true}
            showLegend={false}
            showTooltip={true}
            tooltipFormatter={tooltipFormatter}
            yTickFormatter={yTickFormatter}
            xTickFormatter={xTickFormatter}
          />
        </div>

        {/* Category Legend (for top categories) */}
        <div className="pt-4 border-t border-gray-100">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {sortedData.slice(0, 5).map((category) => (
              <div key={category.id} className="flex items-center space-x-2 min-w-0">
                <div
                  className="w-3 h-3 rounded-sm flex-shrink-0"
                  style={{ backgroundColor: category.color }}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-500 truncate" title={category.categoryName}>
                    {category.categoryName}
                  </p>
                  <p className="text-sm font-semibold text-gray-900">
                    {formatCurrency(category.totalSpent)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
