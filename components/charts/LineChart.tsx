'use client';

import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

/**
 * Default color for line chart
 * Uses the app's primary color
 */
const DEFAULT_COLOR = '#2563eb'; // primary (blue-600)

/**
 * Default colors for multiple lines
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
 * Data point for the line chart
 * The data should have a key for the x-axis and one or more keys for the y-axis values
 */
export interface LineChartDataPoint {
  [key: string]: string | number;
}

/**
 * Props for the LineChart component
 */
export interface LineChartProps {
  /** Array of data points to display in the chart */
  data: LineChartDataPoint[];
  /** Key in data to use for x-axis values */
  xKey: string;
  /** Key(s) in data to use for y-axis values. Can be a single key or array for multiple lines */
  yKey: string | string[];
  /** Label for the x-axis */
  xLabel?: string;
  /** Label for the y-axis */
  yLabel?: string;
  /** Color(s) for the line(s). Can be a single color or array for multiple lines */
  color?: string | string[];
  /** Height of the chart container in pixels */
  height?: number;
  /** Whether to show the grid lines */
  showGrid?: boolean;
  /** Whether to show the legend */
  showLegend?: boolean;
  /** Whether to show the tooltip */
  showTooltip?: boolean;
  /** Whether to show dots on data points */
  showDots?: boolean;
  /** Line type - curved or straight */
  curveType?: 'monotone' | 'linear' | 'step' | 'stepBefore' | 'stepAfter';
  /** Line stroke width */
  strokeWidth?: number;
  /** Custom tooltip formatter function */
  tooltipFormatter?: (value: number, name: string) => [string, string];
  /** Custom x-axis tick formatter */
  xTickFormatter?: (value: string | number) => string;
  /** Custom y-axis tick formatter */
  yTickFormatter?: (value: number) => string;
}

/**
 * Custom tooltip content for the line chart
 */
interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
    dataKey: string;
    payload: LineChartDataPoint;
  }>;
  label?: string;
  formatter?: (value: number, name: string) => [string, string];
}

/**
 * Custom tooltip component for the line chart
 * Displays the x-axis label and all line values on hover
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
              className="w-3 h-3 rounded-full flex-shrink-0"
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
            d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
          />
        </svg>
      </div>
      <p className="text-gray-500 text-sm font-medium">No data available</p>
      <p className="text-gray-400 text-xs mt-1">Add data to see the chart</p>
    </div>
  );
}

/**
 * LineChart component using Recharts
 *
 * A reusable line chart wrapper that provides consistent styling
 * and supports both single and multiple lines with customizable colors.
 *
 * @example
 * // Single line
 * <LineChart
 *   data={[
 *     { month: 'Jan', amount: 400 },
 *     { month: 'Feb', amount: 300 },
 *     { month: 'Mar', amount: 500 },
 *   ]}
 *   xKey="month"
 *   yKey="amount"
 *   xLabel="Month"
 *   yLabel="Amount ($)"
 *   color="#2563eb"
 * />
 *
 * @example
 * // Multiple lines
 * <LineChart
 *   data={[
 *     { month: 'Jan', income: 4000, expenses: 2400 },
 *     { month: 'Feb', income: 3000, expenses: 1398 },
 *   ]}
 *   xKey="month"
 *   yKey={['income', 'expenses']}
 *   color={['#22c55e', '#ef4444']}
 * />
 */
export default function LineChart({
  data,
  xKey,
  yKey,
  xLabel,
  yLabel,
  color = DEFAULT_COLOR,
  height = 300,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  showDots = true,
  curveType = 'monotone',
  strokeWidth = 2,
  tooltipFormatter,
  xTickFormatter,
  yTickFormatter,
}: LineChartProps): React.ReactElement {
  // Handle empty data state
  if (!data || data.length === 0) {
    return <EmptyState />;
  }

  // Normalize yKey to always be an array
  const yKeys = Array.isArray(yKey) ? yKey : [yKey];

  // Normalize colors to always be an array
  const colors = Array.isArray(color) ? color : [color];

  // Get line color by index
  const getLineColor = (index: number): string => {
    if (index < colors.length) {
      return colors[index];
    }
    return DEFAULT_COLORS[index % DEFAULT_COLORS.length];
  };

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart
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
              cursor={{ stroke: '#d1d5db', strokeDasharray: '3 3' }}
            />
          )}
          {showLegend && yKeys.length > 1 && (
            <Legend
              verticalAlign="top"
              align="right"
              iconType="line"
              iconSize={14}
              wrapperStyle={{ paddingBottom: '10px' }}
              formatter={(value: string) => (
                <span className="text-sm text-gray-700">{value}</span>
              )}
            />
          )}
          {yKeys.map((key, index) => (
            <Line
              key={key}
              type={curveType}
              dataKey={key}
              stroke={getLineColor(index)}
              strokeWidth={strokeWidth}
              dot={
                showDots
                  ? {
                      fill: getLineColor(index),
                      stroke: '#ffffff',
                      strokeWidth: 2,
                      r: 4,
                    }
                  : false
              }
              activeDot={
                showDots
                  ? {
                      fill: getLineColor(index),
                      stroke: '#ffffff',
                      strokeWidth: 2,
                      r: 6,
                    }
                  : undefined
              }
            />
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}
