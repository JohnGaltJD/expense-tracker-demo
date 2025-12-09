'use client';

import { useMemo } from 'react';
import Card from '@/components/ui/Card';
import BarChart from '@/components/charts/BarChart';
import { formatCurrency } from '@/lib/utils/currency';

/**
 * Weekly spending data within a month
 */
export interface WeeklyData {
  /** Week identifier (e.g., "Week 1", "Jan 1-7") */
  week: string;
  /** Total amount spent in that week */
  amount: number;
  /** Number of expenses in that week */
  count: number;
}

/**
 * Monthly summary data structure
 */
export interface MonthData {
  /** Year of the data */
  year: number;
  /** Month (1-12) */
  month: number;
  /** Total amount spent in the month */
  totalSpent: number;
  /** Number of expenses in the month */
  expenseCount: number;
  /** Weekly breakdown of spending */
  weeklyBreakdown: WeeklyData[];
}

/**
 * Month option for the selector dropdown
 */
export interface MonthOption {
  /** Value to identify the month (e.g., "2024-01") */
  value: string;
  /** Display label (e.g., "January 2024") */
  label: string;
}

/**
 * Props for the MonthlySummary component
 */
export interface MonthlySummaryProps {
  /** Data for the currently selected month */
  monthData: MonthData;
  /** Callback when month selection changes */
  onMonthChange: (value: string) => void;
  /** Available months for selection */
  availableMonths?: MonthOption[];
  /** Currently selected month value */
  selectedMonth?: string;
}

/**
 * Formats a month number (1-12) and year into a display string
 */
function formatMonthYear(month: number, year: number): string {
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/**
 * Generates a month value string from month and year
 */
function getMonthValue(month: number, year: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

/**
 * MonthlySummary component
 *
 * Displays a comprehensive monthly spending report including:
 * - Summary statistics (total spent, expense count, average)
 * - Bar chart showing weekly spending breakdown
 * - Month selector dropdown for navigation
 *
 * @example
 * ```tsx
 * const monthData = {
 *   year: 2024,
 *   month: 1,
 *   totalSpent: 2500.00,
 *   expenseCount: 42,
 *   weeklyBreakdown: [
 *     { week: 'Week 1', amount: 600, count: 10 },
 *     { week: 'Week 2', amount: 750, count: 12 },
 *     { week: 'Week 3', amount: 550, count: 9 },
 *     { week: 'Week 4', amount: 600, count: 11 },
 *   ],
 * };
 *
 * <MonthlySummary
 *   monthData={monthData}
 *   onMonthChange={(value) => console.log('Selected:', value)}
 *   availableMonths={[
 *     { value: '2024-01', label: 'January 2024' },
 *     { value: '2023-12', label: 'December 2023' },
 *   ]}
 *   selectedMonth="2024-01"
 * />
 * ```
 */
export default function MonthlySummary({
  monthData,
  onMonthChange,
  availableMonths,
  selectedMonth,
}: MonthlySummaryProps): React.ReactElement {
  // Calculate average expense
  const averageExpense = useMemo(() => {
    if (monthData.expenseCount === 0) return 0;
    return monthData.totalSpent / monthData.expenseCount;
  }, [monthData.totalSpent, monthData.expenseCount]);

  // Format weekly data for the bar chart
  const chartData = useMemo(() => {
    return monthData.weeklyBreakdown.map((week) => ({
      week: week.week,
      amount: week.amount,
    }));
  }, [monthData.weeklyBreakdown]);

  // Tooltip formatter for the bar chart
  const tooltipFormatter = (value: number, name: string): [string, string] => {
    return [formatCurrency(value), name === 'amount' ? 'Spent' : name];
  };

  // Y-axis tick formatter for currency
  const yTickFormatter = (value: number): string => {
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(1)}K`;
    }
    return `$${value}`;
  };

  // Current month display value
  const currentMonthDisplay = formatMonthYear(monthData.month, monthData.year);
  const currentMonthValue = selectedMonth || getMonthValue(monthData.month, monthData.year);

  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex flex-col space-y-6">
        {/* Header with title and month selector */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-xl font-semibold text-gray-900">Monthly Summary</h2>

          {/* Month selector dropdown */}
          {availableMonths && availableMonths.length > 0 ? (
            <select
              value={currentMonthValue}
              onChange={(e) => onMonthChange(e.target.value)}
              className="block w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
              aria-label="Select month"
            >
              {availableMonths.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-sm font-medium text-gray-600">
              {currentMonthDisplay}
            </span>
          )}
        </div>

        {/* Summary statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Total Spent */}
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm font-medium text-blue-600 uppercase tracking-wide">
              Total Spent
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-blue-900">
              {formatCurrency(monthData.totalSpent)}
            </p>
          </div>

          {/* Expense Count */}
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-sm font-medium text-green-600 uppercase tracking-wide">
              Expenses
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-green-900">
              {monthData.expenseCount}
            </p>
          </div>

          {/* Average Expense */}
          <div className="bg-purple-50 rounded-lg p-4">
            <p className="text-sm font-medium text-purple-600 uppercase tracking-wide">
              Average
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-purple-900">
              {formatCurrency(averageExpense)}
            </p>
          </div>
        </div>

        {/* Weekly spending bar chart */}
        <div className="pt-4 border-t border-gray-100">
          <h3 className="text-sm font-medium text-gray-700 mb-4">
            Weekly Spending Breakdown
          </h3>
          {chartData.length > 0 ? (
            <BarChart
              data={chartData}
              xKey="week"
              yKey="amount"
              height={250}
              colors="#2563eb"
              showGrid={true}
              showLegend={false}
              showTooltip={true}
              tooltipFormatter={tooltipFormatter}
              yTickFormatter={yTickFormatter}
            />
          ) : (
            <div className="flex items-center justify-center h-[250px] bg-gray-50 rounded-lg">
              <p className="text-gray-500 text-sm">No weekly data available</p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
