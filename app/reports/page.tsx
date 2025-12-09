'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  format,
  subDays,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  parse,
} from 'date-fns';
import Card from '@/components/ui/Card';
import MonthlySummary, {
  type MonthData,
  type MonthOption,
} from '@/components/reports/MonthlySummary';
import CategoryComparison, {
  type CategoryComparisonData,
} from '@/components/reports/CategoryComparison';
import TrendChart, {
  type TrendDataPoint,
  type TimeRange,
} from '@/components/reports/TrendChart';
import TopCategories, {
  type TopCategoryData,
} from '@/components/reports/TopCategories';
import { toast } from '@/lib/utils/toast';

/**
 * Date range for filtering reports
 */
interface DateRange {
  startDate: Date;
  endDate: Date;
}

/**
 * API response for monthly report
 */
interface MonthlyReportResponse {
  success: boolean;
  data: {
    month: string;
    totalSpent: number;
    expenseCount: number;
    averageExpense: number;
    weeklyBreakdown: Array<{
      weekNumber: number;
      startDate: string;
      endDate: string;
      totalSpent: number;
      expenseCount: number;
    }>;
  };
}

/**
 * API response for category spending
 */
interface CategorySpendingResponse {
  success: boolean;
  data: Array<{
    categoryId: string;
    categoryName: string;
    color: string;
    icon: string;
    totalSpent: number;
    expenseCount: number;
    percentage: number;
  }>;
}

/**
 * API response for trend report
 */
interface TrendReportResponse {
  success: boolean;
  data: {
    startDate: string;
    endDate: string;
    granularity: string;
    trend: Array<{
      period: string;
      date: string;
      totalSpent: number;
      expenseCount: number;
    }>;
  };
}

/**
 * Loading skeleton for MonthlySummary component
 */
function MonthlySummarySkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex flex-col space-y-6 animate-pulse">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="h-6 w-40 bg-gray-200 rounded"></div>
          <div className="h-10 w-48 bg-gray-200 rounded"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-gray-100 rounded-lg p-4 h-24"></div>
          <div className="bg-gray-100 rounded-lg p-4 h-24"></div>
          <div className="bg-gray-100 rounded-lg p-4 h-24"></div>
        </div>
        <div className="pt-4 border-t border-gray-100">
          <div className="h-4 w-48 bg-gray-200 rounded mb-4"></div>
          <div className="h-[250px] bg-gray-100 rounded"></div>
        </div>
      </div>
    </Card>
  );
}

/**
 * Loading skeleton for CategoryComparison component
 */
function CategoryComparisonSkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex flex-col space-y-4 animate-pulse">
        <div className="flex justify-between">
          <div className="h-6 w-48 bg-gray-200 rounded"></div>
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
        </div>
        <div className="flex gap-4 pb-4 border-b border-gray-100">
          <div className="h-4 w-24 bg-gray-200 rounded"></div>
          <div className="h-4 w-24 bg-gray-200 rounded"></div>
        </div>
        <div className="h-[350px] bg-gray-100 rounded"></div>
        <div className="pt-4 border-t border-gray-100">
          <div className="grid grid-cols-5 gap-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

/**
 * Loading skeleton for TrendChart component
 */
function TrendChartSkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex flex-col space-y-4 animate-pulse">
        <div className="flex justify-between">
          <div className="h-6 w-40 bg-gray-200 rounded"></div>
          <div className="h-10 w-40 bg-gray-200 rounded"></div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-gray-100">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-gray-100 rounded-lg p-3 h-16"></div>
          ))}
        </div>
        <div className="h-[350px] bg-gray-100 rounded"></div>
        <div className="pt-2 border-t border-gray-100">
          <div className="h-4 w-48 mx-auto bg-gray-200 rounded"></div>
        </div>
      </div>
    </Card>
  );
}

/**
 * Loading skeleton for TopCategories component
 */
function TopCategoriesSkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex flex-col space-y-4 animate-pulse">
        <div className="flex justify-between">
          <div className="h-6 w-36 bg-gray-200 rounded"></div>
          <div className="h-4 w-24 bg-gray-200 rounded"></div>
        </div>
        <div className="pb-4 border-b border-gray-100">
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-3 p-3">
              <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
              <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
              <div className="flex-1 space-y-2">
                <div className="flex justify-between">
                  <div className="h-4 w-24 bg-gray-200 rounded"></div>
                  <div className="h-4 w-16 bg-gray-200 rounded"></div>
                </div>
                <div className="h-2 bg-gray-200 rounded-full"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

/**
 * Calculates the date range for a given TimeRange
 */
function getDateRangeForTimeRange(timeRange: TimeRange): DateRange {
  const now = new Date();

  switch (timeRange) {
    case 'last30days':
      return {
        startDate: subDays(now, 30),
        endDate: now,
      };
    case '6months':
      return {
        startDate: subMonths(now, 6),
        endDate: now,
      };
    case 'year':
      return {
        startDate: startOfYear(now),
        endDate: endOfYear(now),
      };
    case 'alltime':
      // Go back 5 years as a reasonable "all time" range
      return {
        startDate: subMonths(now, 60),
        endDate: now,
      };
    case 'custom':
    default:
      // Default to last 30 days
      return {
        startDate: subDays(now, 30),
        endDate: now,
      };
  }
}

/**
 * Generates available months for the month selector (last 12 months)
 */
function generateAvailableMonths(): MonthOption[] {
  const months: MonthOption[] = [];
  const now = new Date();

  for (let i = 0; i < 12; i++) {
    const date = subMonths(now, i);
    const value = format(date, 'yyyy-MM');
    const label = format(date, 'MMMM yyyy');
    months.push({ value, label });
  }

  return months;
}

/**
 * Reports page component
 *
 * Displays comprehensive reports including:
 * - Monthly summary with weekly breakdown
 * - Category comparison bar chart
 * - Spending trend line chart
 * - Top categories ranked list
 *
 * All reports are filterable by a shared date range.
 */
export default function ReportsPage(): React.ReactElement {
  const router = useRouter();

  // State for date range filter
  const [selectedMonth, setSelectedMonth] = useState<string>(
    format(new Date(), 'yyyy-MM')
  );
  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRange>('last30days');
  const [customDateRange, setCustomDateRange] = useState<DateRange | null>(null);

  // State for report data
  const [monthlyData, setMonthlyData] = useState<MonthData | null>(null);
  const [categoryData, setCategoryData] = useState<CategoryComparisonData[]>([]);
  const [trendData, setTrendData] = useState<TrendDataPoint[]>([]);
  const [topCategoryData, setTopCategoryData] = useState<TopCategoryData[]>([]);

  // State for loading
  const [isLoadingMonthly, setIsLoadingMonthly] = useState(true);
  const [isLoadingCategory, setIsLoadingCategory] = useState(true);
  const [isLoadingTrend, setIsLoadingTrend] = useState(true);
  const [isLoadingTopCategories, setIsLoadingTopCategories] = useState(true);

  // State for errors
  const [monthlyError, setMonthlyError] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [trendError, setTrendError] = useState<string | null>(null);
  const [topCategoriesError, setTopCategoriesError] = useState<string | null>(null);

  // Available months for the selector
  const availableMonths = useMemo(() => generateAvailableMonths(), []);

  // Current date range based on selected time range
  const currentDateRange = useMemo((): DateRange => {
    if (selectedTimeRange === 'custom' && customDateRange) {
      return customDateRange;
    }
    return getDateRangeForTimeRange(selectedTimeRange);
  }, [selectedTimeRange, customDateRange]);

  /**
   * Fetches monthly report data
   */
  const fetchMonthlyReport = useCallback(async (month: string): Promise<void> => {
    setIsLoadingMonthly(true);
    setMonthlyError(null);

    try {
      const response = await fetch(`/api/reports/monthly?month=${month}`);
      const json: MonthlyReportResponse = await response.json();

      if (!response.ok || !json.success) {
        throw new Error('Failed to fetch monthly report');
      }

      // Parse the month string to extract year and month
      const parsedDate = parse(json.data.month, 'yyyy-MM', new Date());
      const year = parsedDate.getFullYear();
      const monthNum = parsedDate.getMonth() + 1;

      // Transform weekly breakdown to the format expected by MonthlySummary
      const weeklyBreakdown = json.data.weeklyBreakdown.map((week) => ({
        week: `Week ${week.weekNumber}`,
        amount: week.totalSpent,
        count: week.expenseCount,
      }));

      const monthData: MonthData = {
        year,
        month: monthNum,
        totalSpent: json.data.totalSpent,
        expenseCount: json.data.expenseCount,
        weeklyBreakdown,
      };

      setMonthlyData(monthData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setMonthlyError(errorMessage);
      toast.error(errorMessage);
      // Keep console.error for debugging purposes
      console.error('Error fetching monthly report:', err);
    } finally {
      setIsLoadingMonthly(false);
    }
  }, []);

  /**
   * Fetches category spending data for CategoryComparison and TopCategories
   */
  const fetchCategoryReport = useCallback(async (dateRange: DateRange): Promise<void> => {
    setIsLoadingCategory(true);
    setIsLoadingTopCategories(true);
    setCategoryError(null);
    setTopCategoriesError(null);

    try {
      const startDate = format(dateRange.startDate, 'yyyy-MM-dd');
      const endDate = format(dateRange.endDate, 'yyyy-MM-dd');

      const response = await fetch(
        `/api/reports/by-category?startDate=${startDate}&endDate=${endDate}`
      );
      const json: CategorySpendingResponse = await response.json();

      if (!response.ok || !json.success) {
        throw new Error('Failed to fetch category report');
      }

      // Transform data for CategoryComparison
      const comparisonData: CategoryComparisonData[] = json.data.map((cat) => ({
        id: cat.categoryId,
        categoryName: cat.categoryName,
        color: cat.color,
        totalSpent: cat.totalSpent,
      }));

      // Transform data for TopCategories
      const topCatData: TopCategoryData[] = json.data.map((cat) => ({
        id: cat.categoryId,
        categoryName: cat.categoryName,
        iconName: cat.icon,
        color: cat.color,
        totalSpent: cat.totalSpent,
        percentage: cat.percentage,
      }));

      setCategoryData(comparisonData);
      setTopCategoryData(topCatData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setCategoryError(errorMessage);
      setTopCategoriesError(errorMessage);
      toast.error(errorMessage);
      // Keep console.error for debugging purposes
      console.error('Error fetching category report:', err);
    } finally {
      setIsLoadingCategory(false);
      setIsLoadingTopCategories(false);
    }
  }, []);

  /**
   * Fetches trend data for TrendChart
   */
  const fetchTrendReport = useCallback(async (dateRange: DateRange): Promise<void> => {
    setIsLoadingTrend(true);
    setTrendError(null);

    try {
      const startDate = format(dateRange.startDate, 'yyyy-MM-dd');
      const endDate = format(dateRange.endDate, 'yyyy-MM-dd');

      const response = await fetch(
        `/api/reports/trend?startDate=${startDate}&endDate=${endDate}`
      );
      const json: TrendReportResponse = await response.json();

      if (!response.ok || !json.success) {
        throw new Error('Failed to fetch trend report');
      }

      // Transform data for TrendChart
      const transformedTrendData: TrendDataPoint[] = json.data.trend.map((point) => ({
        date: point.date,
        amount: point.totalSpent,
        count: point.expenseCount,
      }));

      setTrendData(transformedTrendData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setTrendError(errorMessage);
      toast.error(errorMessage);
      // Keep console.error for debugging purposes
      console.error('Error fetching trend report:', err);
    } finally {
      setIsLoadingTrend(false);
    }
  }, []);

  /**
   * Handle month change from MonthlySummary
   */
  const handleMonthChange = useCallback(
    (month: string): void => {
      setSelectedMonth(month);
      fetchMonthlyReport(month);

      // Update date range based on selected month to sync all reports
      const parsedMonth = parse(month, 'yyyy-MM', new Date());
      const monthStart = startOfMonth(parsedMonth);
      const monthEnd = endOfMonth(parsedMonth);
      const newDateRange = { startDate: monthStart, endDate: monthEnd };

      // Fetch category and trend data with the new month range
      fetchCategoryReport(newDateRange);
      fetchTrendReport(newDateRange);
    },
    [fetchMonthlyReport, fetchCategoryReport, fetchTrendReport]
  );

  /**
   * Handle time range change from TrendChart
   */
  const handleTimeRangeChange = useCallback(
    (range: TimeRange, customRange?: { start: Date; end: Date }): void => {
      setSelectedTimeRange(range);

      let dateRange: DateRange;

      if (range === 'custom' && customRange) {
        dateRange = { startDate: customRange.start, endDate: customRange.end };
        setCustomDateRange(dateRange);
      } else {
        dateRange = getDateRangeForTimeRange(range);
        setCustomDateRange(null);
      }

      // Fetch category and trend data with the new date range
      fetchCategoryReport(dateRange);
      fetchTrendReport(dateRange);
    },
    [fetchCategoryReport, fetchTrendReport]
  );

  /**
   * Navigate to add expense page
   */
  const handleAddExpense = useCallback(() => {
    router.push('/expenses/new');
  }, [router]);

  // Fetch initial data on mount
  useEffect(() => {
    fetchMonthlyReport(selectedMonth);
    fetchCategoryReport(currentDateRange);
    fetchTrendReport(currentDateRange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount

  return (
    <main className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Reports</h1>
          <p className="mt-1 text-sm text-gray-500">
            Analyze your spending patterns and track your financial progress
          </p>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 gap-6">
          {/* Monthly Summary - Full Width */}
          <div className="col-span-1">
            {isLoadingMonthly ? (
              <MonthlySummarySkeleton />
            ) : monthlyError ? (
              <Card padding="lg" shadow="md" rounded="lg">
                <div className="text-center py-8">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-red-100 flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-red-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                  </div>
                  <p className="text-gray-500 text-sm">{monthlyError}</p>
                  <button
                    onClick={() => fetchMonthlyReport(selectedMonth)}
                    className="mt-4 text-sm text-primary hover:text-primary-700 font-medium"
                  >
                    Try Again
                  </button>
                </div>
              </Card>
            ) : monthlyData ? (
              <MonthlySummary
                monthData={monthlyData}
                onMonthChange={handleMonthChange}
                availableMonths={availableMonths}
                selectedMonth={selectedMonth}
              />
            ) : null}
          </div>

          {/* Trend Chart - Full Width */}
          <div className="col-span-1">
            {isLoadingTrend ? (
              <TrendChartSkeleton />
            ) : trendError ? (
              <Card padding="lg" shadow="md" rounded="lg">
                <div className="text-center py-8">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-red-100 flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-red-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                  </div>
                  <p className="text-gray-500 text-sm">{trendError}</p>
                  <button
                    onClick={() => fetchTrendReport(currentDateRange)}
                    className="mt-4 text-sm text-primary hover:text-primary-700 font-medium"
                  >
                    Try Again
                  </button>
                </div>
              </Card>
            ) : (
              <TrendChart
                trendData={trendData}
                onRangeChange={handleTimeRangeChange}
                selectedRange={selectedTimeRange}
                customDateRange={
                  customDateRange
                    ? { start: customDateRange.startDate, end: customDateRange.endDate }
                    : undefined
                }
                title="Spending Trend"
                showRangeSelector={true}
                onAddExpense={handleAddExpense}
              />
            )}
          </div>

          {/* Two-column layout for Category Comparison and Top Categories on larger screens */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Comparison */}
            <div className="col-span-1">
              {isLoadingCategory ? (
                <CategoryComparisonSkeleton />
              ) : categoryError ? (
                <Card padding="lg" shadow="md" rounded="lg">
                  <div className="text-center py-8">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-red-100 flex items-center justify-center">
                      <svg
                        className="w-6 h-6 text-red-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                      </svg>
                    </div>
                    <p className="text-gray-500 text-sm">{categoryError}</p>
                    <button
                      onClick={() => fetchCategoryReport(currentDateRange)}
                      className="mt-4 text-sm text-primary hover:text-primary-700 font-medium"
                    >
                      Try Again
                    </button>
                  </div>
                </Card>
              ) : (
                <CategoryComparison
                  categoryData={categoryData}
                  topN={10}
                  title="Category Comparison"
                  onAddExpense={handleAddExpense}
                />
              )}
            </div>

            {/* Top Categories */}
            <div className="col-span-1">
              {isLoadingTopCategories ? (
                <TopCategoriesSkeleton />
              ) : topCategoriesError ? (
                <Card padding="lg" shadow="md" rounded="lg">
                  <div className="text-center py-8">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-red-100 flex items-center justify-center">
                      <svg
                        className="w-6 h-6 text-red-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                      </svg>
                    </div>
                    <p className="text-gray-500 text-sm">{topCategoriesError}</p>
                    <button
                      onClick={() => fetchCategoryReport(currentDateRange)}
                      className="mt-4 text-sm text-primary hover:text-primary-700 font-medium"
                    >
                      Try Again
                    </button>
                  </div>
                </Card>
              ) : (
                <TopCategories
                  categoryData={topCategoryData}
                  topN={5}
                  title="Top Categories"
                  showMedals={true}
                  onAddExpense={handleAddExpense}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
