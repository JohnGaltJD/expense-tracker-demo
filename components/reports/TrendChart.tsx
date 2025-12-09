'use client';

import { useMemo } from 'react';
import Card from '@/components/ui/Card';
import LineChart from '@/components/charts/LineChart';
import { formatCurrency } from '@/lib/utils/currency';
import { formatDate, formatShortDate, formatMonthYear } from '@/lib/utils/date';

/**
 * Time range options for the trend chart
 */
export type TimeRange = 'last30days' | '6months' | 'year' | 'alltime' | 'custom';

/**
 * Time range option for the selector dropdown
 */
export interface TimeRangeOption {
  /** Value to identify the time range */
  value: TimeRange;
  /** Display label (e.g., "Last 30 Days") */
  label: string;
}

/**
 * Data point for the spending trend
 */
export interface TrendDataPoint {
  /** Date for this data point (ISO string or Date object) */
  date: string | Date;
  /** Total amount spent on this date/period */
  amount: number;
  /** Optional expense count for this date/period */
  count?: number;
}

/**
 * Props for the TrendChart component
 */
export interface TrendChartProps {
  /** Array of trend data points to display in the chart */
  trendData: TrendDataPoint[];
  /** Callback when time range selection changes */
  onRangeChange: (range: TimeRange, customRange?: { start: Date; end: Date }) => void;
  /** Currently selected time range (default: 'last30days') */
  selectedRange?: TimeRange;
  /** Custom time range dates (when selectedRange is 'custom') */
  customDateRange?: { start: Date; end: Date };
  /** Title for the component (default: 'Spending Trend') */
  title?: string;
  /** Height of the chart in pixels (default: 350) */
  chartHeight?: number;
  /** Whether to show the time range selector (default: true) */
  showRangeSelector?: boolean;
  /** Color for the line (default: primary blue) */
  lineColor?: string;
  /** Optional callback when add expense button is clicked in empty state */
  onAddExpense?: () => void;
}

/**
 * Default time range options
 */
const DEFAULT_RANGE_OPTIONS: TimeRangeOption[] = [
  { value: 'last30days', label: 'Last 30 Days' },
  { value: '6months', label: 'Last 6 Months' },
  { value: 'year', label: 'Last Year' },
  { value: 'alltime', label: 'All Time' },
  { value: 'custom', label: 'Custom Range' },
];

/**
 * Custom tooltip formatter for the line chart
 * Formats the amount as currency
 */
function tooltipFormatter(value: number, name: string): [string, string] {
  return [formatCurrency(value), name === 'amount' ? 'Spent' : name];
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
 * Determines the appropriate date format based on time range
 */
function getDateFormatter(range: TimeRange): (value: string | number) => string {
  return (value: string | number): string => {
    const dateStr = String(value);
    // Handle different date formats that might come from the data
    if (!dateStr) return '';

    switch (range) {
      case 'last30days':
        // Short format for daily view (e.g., "1/15")
        return formatShortDate(dateStr).slice(0, 5);
      case '6months':
      case 'year':
        // Month format for longer periods (e.g., "Jan 2025")
        return formatMonthYear(dateStr);
      case 'alltime':
        // Month format for all time
        return formatMonthYear(dateStr);
      case 'custom':
        // Short date format for custom ranges
        return formatShortDate(dateStr).slice(0, 5);
      default:
        return formatDate(dateStr);
    }
  };
}

/**
 * TrendChart component
 *
 * Displays a line chart showing spending trend over time with
 * configurable time range selection. The chart shows dates on the
 * x-axis and amounts on the y-axis with proper currency formatting.
 *
 * @example
 * ```tsx
 * const trendData = [
 *   { date: '2024-01-01', amount: 500, count: 5 },
 *   { date: '2024-01-02', amount: 350, count: 3 },
 *   { date: '2024-01-03', amount: 800, count: 8 },
 * ];
 *
 * <TrendChart
 *   trendData={trendData}
 *   onRangeChange={(range) => console.log('Selected:', range)}
 *   selectedRange="last30days"
 * />
 * ```
 */
export default function TrendChart({
  trendData,
  onRangeChange,
  selectedRange = 'last30days',
  customDateRange,
  title = 'Spending Trend',
  chartHeight = 350,
  showRangeSelector = true,
  lineColor = '#2563eb',
  onAddExpense,
}: TrendChartProps): React.ReactElement {
  // Transform data for the LineChart component
  const chartData = useMemo(() => {
    return trendData.map((point) => ({
      date: typeof point.date === 'string' ? point.date : point.date.toISOString().split('T')[0],
      amount: point.amount,
    }));
  }, [trendData]);

  // Calculate summary statistics
  const stats = useMemo(() => {
    if (trendData.length === 0) {
      return { total: 0, average: 0, min: 0, max: 0, periods: 0 };
    }

    const amounts = trendData.map((d) => d.amount);
    const total = amounts.reduce((sum, amt) => sum + amt, 0);
    const average = total / amounts.length;
    const min = Math.min(...amounts);
    const max = Math.max(...amounts);

    return { total, average, min, max, periods: trendData.length };
  }, [trendData]);

  // X-axis formatter based on selected range
  const xTickFormatter = useMemo(() => {
    return getDateFormatter(selectedRange);
  }, [selectedRange]);

  // Handle range change
  const handleRangeChange = (event: React.ChangeEvent<HTMLSelectElement>): void => {
    const newRange = event.target.value as TimeRange;
    if (newRange === 'custom') {
      // For custom range, we still call the callback but the parent should show a date picker
      onRangeChange(newRange, customDateRange);
    } else {
      onRangeChange(newRange);
    }
  };

  // Display label for the selected range
  const rangeLabel = DEFAULT_RANGE_OPTIONS.find((opt) => opt.value === selectedRange)?.label || 'Last 30 Days';

  // Custom range display text
  const customRangeText = customDateRange
    ? `${formatShortDate(customDateRange.start)} - ${formatShortDate(customDateRange.end)}`
    : '';

  // Empty state when no data is provided
  if (!trendData || trendData.length === 0) {
    return (
      <Card padding="lg" shadow="md" rounded="lg">
        <div className="flex flex-col space-y-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            {showRangeSelector && (
              <select
                value={selectedRange}
                onChange={handleRangeChange}
                className="block w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
                aria-label="Select time range"
              >
                {DEFAULT_RANGE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Empty state */}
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
                  d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                />
              </svg>
            </div>
            <p className="text-gray-500 text-sm font-medium">No trend data available</p>
            <p className="text-gray-400 text-xs mt-1">Add expenses to see spending trends</p>
            {onAddExpense && (
              <button
                onClick={onAddExpense}
                className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                Add Expense
              </button>
            )}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex flex-col space-y-4">
        {/* Header with title and time range selector */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            {selectedRange === 'custom' && customRangeText && (
              <p className="text-sm text-gray-500 mt-1">{customRangeText}</p>
            )}
          </div>

          {/* Time range selector dropdown */}
          {showRangeSelector && (
            <select
              value={selectedRange}
              onChange={handleRangeChange}
              className="block w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
              aria-label="Select time range"
            >
              {DEFAULT_RANGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Summary statistics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-gray-100">
          {/* Total */}
          <div className="bg-blue-50 rounded-lg p-3">
            <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Total</p>
            <p className="mt-1 text-lg sm:text-xl font-bold text-blue-900">
              {formatCurrency(stats.total)}
            </p>
          </div>

          {/* Average */}
          <div className="bg-green-50 rounded-lg p-3">
            <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Average</p>
            <p className="mt-1 text-lg sm:text-xl font-bold text-green-900">
              {formatCurrency(stats.average)}
            </p>
          </div>

          {/* Highest */}
          <div className="bg-orange-50 rounded-lg p-3">
            <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Highest</p>
            <p className="mt-1 text-lg sm:text-xl font-bold text-orange-900">
              {formatCurrency(stats.max)}
            </p>
          </div>

          {/* Lowest */}
          <div className="bg-purple-50 rounded-lg p-3">
            <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Lowest</p>
            <p className="mt-1 text-lg sm:text-xl font-bold text-purple-900">
              {formatCurrency(stats.min)}
            </p>
          </div>
        </div>

        {/* Line Chart */}
        <div className="pt-2">
          <LineChart
            data={chartData}
            xKey="date"
            yKey="amount"
            height={chartHeight}
            color={lineColor}
            showGrid={true}
            showLegend={false}
            showTooltip={true}
            showDots={chartData.length <= 31}
            curveType="monotone"
            strokeWidth={2}
            tooltipFormatter={tooltipFormatter}
            xTickFormatter={xTickFormatter}
            yTickFormatter={yTickFormatter}
          />
        </div>

        {/* Range info footer */}
        <div className="pt-2 border-t border-gray-100">
          <p className="text-xs text-gray-500 text-center">
            Showing {stats.periods} data points for {rangeLabel.toLowerCase()}
          </p>
        </div>
      </div>
    </Card>
  );
}
