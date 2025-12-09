'use client';

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Card from '@/components/ui/Card';
import { formatCurrency } from '@/lib/utils/currency';

/**
 * Data structure for category spending
 */
export interface CategorySpendingData {
  /** Display name of the category */
  categoryName: string;
  /** Hex color code for the category (e.g., '#FF5733') */
  color: string;
  /** Total amount spent in this category */
  totalSpent: number;
  /** Percentage of total spending this category represents */
  percentage: number;
}

/**
 * Props for the SpendingByCategory component
 */
export interface SpendingByCategoryProps {
  /** Array of category spending data to display in the pie chart */
  data: CategorySpendingData[];
}

/**
 * Custom tooltip content for the pie chart
 */
interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    payload: CategorySpendingData;
  }>;
}

/**
 * Custom tooltip component for the pie chart
 * Displays category name, amount, and percentage on hover
 */
function CustomTooltip({ active, payload }: CustomTooltipProps): React.ReactElement | null {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const data = payload[0].payload;

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
      <p className="font-semibold text-gray-900">{data.categoryName}</p>
      <p className="text-sm text-gray-600">
        Amount: <span className="font-medium">{formatCurrency(data.totalSpent)}</span>
      </p>
      <p className="text-sm text-gray-600">
        Percentage: <span className="font-medium">{data.percentage.toFixed(1)}%</span>
      </p>
    </div>
  );
}

/**
 * Custom legend formatter for the pie chart
 * Displays category name with color indicator
 */
function renderLegendText(value: string): React.ReactElement {
  return <span className="text-sm text-gray-700">{value}</span>;
}

/**
 * Custom label renderer for pie slices
 * Shows percentage on each slice
 */
interface LabelProps {
  cx: number;
  cy: number;
  midAngle: number;
  innerRadius: number;
  outerRadius: number;
  percent: number;
}

function renderCustomizedLabel({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}: LabelProps): React.ReactElement | null {
  // Only show label if percentage is greater than 5%
  if (percent < 0.05) {
    return null;
  }

  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      className="text-xs font-medium"
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

/**
 * SpendingByCategory pie chart component
 *
 * Displays a pie chart showing spending distribution across categories.
 * Each slice is colored according to the category's color property.
 * Includes interactive tooltip on hover and legend below the chart.
 *
 * @example
 * <SpendingByCategory
 *   data={[
 *     { categoryName: 'Food', color: '#FF5733', totalSpent: 500, percentage: 50 },
 *     { categoryName: 'Transport', color: '#33FF57', totalSpent: 300, percentage: 30 },
 *     { categoryName: 'Entertainment', color: '#3357FF', totalSpent: 200, percentage: 20 },
 *   ]}
 * />
 */
export default function SpendingByCategory({
  data,
}: SpendingByCategoryProps): React.ReactElement {
  // Empty state when no data is provided
  if (!data || data.length === 0) {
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
                d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
              />
            </svg>
          </div>
          <p className="text-gray-500 text-sm font-medium">No spending data available</p>
          <p className="text-gray-400 text-xs mt-1">Add expenses to see your spending breakdown</p>
        </div>
      </Card>
    );
  }

  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex flex-col">
        {/* Header */}
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Spending by Category</h3>

        {/* Pie Chart Container */}
        <div className="w-full h-64 sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius="80%"
                innerRadius="40%"
                dataKey="totalSpent"
                nameKey="categoryName"
                paddingAngle={2}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    stroke={entry.color}
                    strokeWidth={1}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="bottom"
                align="center"
                layout="horizontal"
                iconType="circle"
                iconSize={10}
                formatter={renderLegendText}
                wrapperStyle={{ paddingTop: '20px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-4 border-t border-gray-100">
          {data.slice(0, 3).map((category) => (
            <div key={category.categoryName} className="flex items-center space-x-2">
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: category.color }}
              />
              <div className="min-w-0">
                <p className="text-xs text-gray-500 truncate">{category.categoryName}</p>
                <p className="text-sm font-semibold text-gray-900">
                  {formatCurrency(category.totalSpent)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
