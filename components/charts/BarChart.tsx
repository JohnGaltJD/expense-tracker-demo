'use client';

import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

/**
 * Default colors for bar chart
 * Uses the app's theme colors
 */
const DEFAULT_COLORS = [
  '#2563eb', // primary (blue-600)
  '#22c55e', // success (green-500)
  '#eab308', // warning (yellow-500)
  '#ef4444', // danger (red-500)
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
  '#06b6d4', // cyan-500
  '#f97316', // orange-500
];

/**
 * Data point for the bar chart
 * The data should have a key for the x-axis and one or more keys for the y-axis values
 */
export interface BarChartDataPoint {
  [key: string]: string | number;
}

/**
 * Props for the BarChart component
 */
export interface BarChartProps {
  /** Array of data points to display in the chart */
  data: BarChartDataPoint[];
  /** Key in data to use for x-axis values */
  xKey: string;
  /** Key(s) in data to use for y-axis values. Can be a single key or array for grouped bars */
  yKey: string | string[];
  /** Label for the x-axis */
  xLabel?: string;
  /** Label for the y-axis */
  yLabel?: string;
  /** Colors for the bars. Can be a single color, array of colors, or function */
  colors?: string | string[] | ((entry: BarChartDataPoint, index: number) => string);
  /** Height of the chart container in pixels */
  height?: number;
  /** Whether to show the grid lines */
  showGrid?: boolean;
  /** Whether to show the legend */
  showLegend?: boolean;
  /** Whether to show the tooltip */
  showTooltip?: boolean;
  /** Custom tooltip formatter function */
  tooltipFormatter?: (value: number, name: string) => [string, string];
  /** Custom x-axis tick formatter */
  xTickFormatter?: (value: string | number) => string;
  /** Custom y-axis tick formatter */
  yTickFormatter?: (value: number) => string;
}

/**
 * Custom tooltip content for the bar chart
 */
interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
    dataKey: string;
    payload: BarChartDataPoint;
  }>;
  label?: string;
  formatter?: (value: number, name: string) => [string, string];
}

/**
 * Custom tooltip component for the bar chart
 * Displays the x-axis label and all bar values on hover
 */
function CustomTooltip({
  active,
  payload,
  label,
  formatter,
}: CustomTooltipProps): React.ReactElement | null {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
      <p className="font-semibold text-gray-900 mb-2">{label}</p>
      {payload.map((entry, index) => {
        const [formattedValue, formattedName] = formatter
          ? formatter(entry.value, entry.name)
          : [String(entry.value), entry.name];
        return (
          <div key={index} className="flex items-center space-x-2 text-sm">
            <div
              className="w-3 h-3 rounded-sm flex-shrink-0"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-gray-600">{formattedName}:</span>
            <span className="font-medium text-gray-900">{formattedValue}</span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Empty state component when no data is provided
 */
function EmptyState(): React.ReactElement {
  return (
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
      <p className="text-gray-500 text-sm font-medium">No data available</p>
      <p className="text-gray-400 text-xs mt-1">Add data to see the chart</p>
    </div>
  );
}

/**
 * BarChart component using Recharts
 *
 * A reusable bar chart wrapper that provides consistent styling
 * and supports both single and grouped bars with customizable colors.
 *
 * @example
 * // Single bar
 * <BarChart
 *   data={[
 *     { month: 'Jan', amount: 400 },
 *     { month: 'Feb', amount: 300 },
 *     { month: 'Mar', amount: 500 },
 *   ]}
 *   xKey="month"
 *   yKey="amount"
 *   xLabel="Month"
 *   yLabel="Amount ($)"
 *   colors="#2563eb"
 * />
 *
 * @example
 * // Grouped bars
 * <BarChart
 *   data={[
 *     { month: 'Jan', income: 4000, expenses: 2400 },
 *     { month: 'Feb', income: 3000, expenses: 1398 },
 *   ]}
 *   xKey="month"
 *   yKey={['income', 'expenses']}
 *   colors={['#22c55e', '#ef4444']}
 * />
 */
export default function BarChart({
  data,
  xKey,
  yKey,
  xLabel,
  yLabel,
  colors = DEFAULT_COLORS,
  height = 300,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  tooltipFormatter,
  xTickFormatter,
  yTickFormatter,
}: BarChartProps): React.ReactElement {
  // Handle empty data state
  if (!data || data.length === 0) {
    return <EmptyState />;
  }

  // Normalize yKey to always be an array
  const yKeys = Array.isArray(yKey) ? yKey : [yKey];

  // Resolve colors for each bar
  const getBarColor = (yKeyName: string, index: number): string => {
    if (typeof colors === 'string') {
      return colors;
    }
    if (Array.isArray(colors)) {
      return colors[index % colors.length];
    }
    return DEFAULT_COLORS[index % DEFAULT_COLORS.length];
  };

  // Get cell color for single yKey with per-data-point colors
  const getCellColor = (entry: BarChartDataPoint, index: number): string => {
    if (typeof colors === 'function') {
      return colors(entry, index);
    }
    if (typeof colors === 'string') {
      return colors;
    }
    if (Array.isArray(colors)) {
      return colors[index % colors.length];
    }
    return DEFAULT_COLORS[index % DEFAULT_COLORS.length];
  };

  // Check if we should use per-cell coloring (single yKey with function colors)
  const usePerCellColors = yKeys.length === 1 && typeof colors === 'function';

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: xLabel ? 40 : 20,
          }}
        >
          {showGrid && (
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          )}
          <XAxis
            dataKey={xKey}
            tick={{ fill: '#6b7280', fontSize: 12 }}
            tickLine={{ stroke: '#d1d5db' }}
            axisLine={{ stroke: '#d1d5db' }}
            tickFormatter={xTickFormatter}
            label={
              xLabel
                ? {
                    value: xLabel,
                    position: 'bottom',
                    offset: 0,
                    fill: '#374151',
                    fontSize: 14,
                  }
                : undefined
            }
          />
          <YAxis
            tick={{ fill: '#6b7280', fontSize: 12 }}
            tickLine={{ stroke: '#d1d5db' }}
            axisLine={{ stroke: '#d1d5db' }}
            tickFormatter={yTickFormatter}
            label={
              yLabel
                ? {
                    value: yLabel,
                    angle: -90,
                    position: 'insideLeft',
                    fill: '#374151',
                    fontSize: 14,
                    style: { textAnchor: 'middle' },
                  }
                : undefined
            }
          />
          {showTooltip && (
            <Tooltip
              content={<CustomTooltip formatter={tooltipFormatter} />}
              cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }}
            />
          )}
          {showLegend && yKeys.length > 1 && (
            <Legend
              verticalAlign="top"
              align="right"
              iconType="square"
              iconSize={12}
              wrapperStyle={{ paddingBottom: '10px' }}
              formatter={(value: string) => (
                <span className="text-sm text-gray-700">{value}</span>
              )}
            />
          )}
          {yKeys.map((key, index) => (
            <Bar
              key={key}
              dataKey={key}
              fill={getBarColor(key, index)}
              radius={[4, 4, 0, 0]}
              maxBarSize={60}
            >
              {usePerCellColors &&
                data.map((entry, cellIndex) => (
                  <Cell
                    key={`cell-${cellIndex}`}
                    fill={getCellColor(entry, cellIndex)}
                  />
                ))}
            </Bar>
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}
