'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Plus, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import SpendingSummary from '@/components/dashboard/SpendingSummary';
import SpendingByCategory, { type CategorySpendingData } from '@/components/dashboard/SpendingByCategory';
import RecentExpenses from '@/components/dashboard/RecentExpenses';
import BudgetProgress from '@/components/dashboard/BudgetProgress';
import Card from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { formatCurrency } from '@/lib/utils/currency';
import type { ExpenseWithCategory } from '@/types/expense';

/**
 * Summary data from GET /api/reports/summary
 */
interface SummaryData {
  totalSpent: number;
  expenseCount: number;
  averageExpense: number;
  month: string;
}

/**
 * Category spending data from GET /api/reports/by-category
 */
interface CategoryData {
  categoryId: string;
  categoryName: string;
  color: string;
  icon: string;
  totalSpent: number;
  expenseCount: number;
  percentage: number;
}

/**
 * Category data from GET /api/categories
 */
interface CategoryWithBudget {
  id: string;
  name: string;
  color: string;
  icon: string;
  budget: number | null;
  createdAt: string;
  _count: {
    expenses: number;
  };
}

/**
 * Total budget data from GET /api/budgets
 */
interface TotalBudgetData {
  id: string;
  month: string;
  totalBudget: number;
  createdAt: string;
}

/**
 * API response structure for summary endpoint
 */
interface SummaryResponse {
  success: boolean;
  data: SummaryData;
}

/**
 * API response structure for by-category endpoint
 */
interface CategoryResponse {
  success: boolean;
  data: CategoryData[];
}

/**
 * API response structure for categories endpoint
 */
interface CategoriesResponse {
  success: boolean;
  data: CategoryWithBudget[];
}

/**
 * API response structure for expenses endpoint
 */
interface ExpensesResponse {
  success: boolean;
  data: ExpenseWithCategory[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

/**
 * API response structure for budget endpoint
 */
interface BudgetResponse {
  success: boolean;
  data: TotalBudgetData;
  error?: {
    code: string;
    message: string;
  };
}

/**
 * Combined budget data for display
 */
interface BudgetDisplayData {
  categoryId: string;
  categoryName: string;
  color: string;
  spent: number;
  budget: number;
}

/**
 * Loading skeleton component for the summary card
 */
function SummarySkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex flex-col space-y-4 animate-pulse">
        <div className="h-4 w-40 bg-gray-200 rounded"></div>
        <div className="h-12 w-48 bg-gray-200 rounded"></div>
        <div className="flex flex-col sm:flex-row sm:space-x-6 space-y-2 sm:space-y-0 pt-2 border-t border-gray-100">
          <div className="h-4 w-24 bg-gray-200 rounded"></div>
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    </Card>
  );
}

/**
 * Loading skeleton component for the chart card
 */
function ChartSkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex flex-col animate-pulse">
        <div className="h-6 w-48 bg-gray-200 rounded mb-4"></div>
        <div className="w-full h-64 sm:h-80 flex items-center justify-center">
          <div className="w-48 h-48 rounded-full bg-gray-200"></div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-4 border-t border-gray-100">
          <div className="h-10 bg-gray-200 rounded"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
          <div className="h-10 bg-gray-200 rounded hidden sm:block"></div>
        </div>
      </div>
    </Card>
  );
}

/**
 * Loading skeleton component for the recent expenses card
 */
function RecentExpensesSkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="animate-pulse">
        <div className="flex items-center justify-between mb-4">
          <div className="h-6 w-40 bg-gray-200 rounded"></div>
          <div className="h-4 w-16 bg-gray-200 rounded"></div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4 p-3">
              <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 bg-gray-200 rounded"></div>
                <div className="h-3 w-1/2 bg-gray-200 rounded"></div>
              </div>
              <div className="h-4 w-16 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

/**
 * Loading skeleton component for the budget tracking card
 */
function BudgetTrackingSkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="animate-pulse">
        <div className="h-6 w-40 bg-gray-200 rounded mb-4"></div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <div className="h-4 w-24 bg-gray-200 rounded"></div>
                <div className="h-4 w-12 bg-gray-200 rounded"></div>
              </div>
              <div className="h-2 w-full bg-gray-200 rounded"></div>
              <div className="flex justify-between">
                <div className="h-3 w-20 bg-gray-200 rounded"></div>
                <div className="h-3 w-16 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

/**
 * Loading skeleton for total budget progress
 */
function TotalBudgetSkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="animate-pulse">
        <div className="h-6 w-48 bg-gray-200 rounded mb-4"></div>
        <div className="space-y-3">
          <div className="h-4 w-full bg-gray-200 rounded"></div>
          <div className="flex justify-between">
            <div className="h-4 w-24 bg-gray-200 rounded"></div>
            <div className="h-4 w-24 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    </Card>
  );
}

/**
 * Warning icon SVG component - displayed when budget is at 80%+ but under 100%
 */
function WarningIcon(): React.ReactElement {
  return (
    <svg
      className="w-5 h-5 text-yellow-500 flex-shrink-0"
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
      className="w-5 h-5 text-red-500 flex-shrink-0"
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
 * Determines the status color based on budget usage percentage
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
 * Total Budget Progress component
 */
interface TotalBudgetProgressProps {
  totalSpent: number;
  totalBudget: number;
  onEditClick: () => void;
}

function TotalBudgetProgress({
  totalSpent,
  totalBudget,
  onEditClick,
}: TotalBudgetProgressProps): React.ReactElement {
  const percentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : (totalSpent > 0 ? 100 : 0);
  const displayPercentage = Math.min(percentage, 100);
  const isWarning = percentage >= 80 && percentage < 100;
  const isOverBudget = percentage >= 100;
  const statusColor = getStatusColor(percentage);
  const remaining = totalBudget - totalSpent;

  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-primary" />
          Monthly Budget
        </h2>
        <button
          onClick={onEditClick}
          className="text-sm text-primary hover:text-primary-700 font-medium transition-colors"
        >
          Edit Budget
        </button>
      </div>

      {/* Status alert */}
      {isOverBudget && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
          <AlertIcon />
          <span className="text-sm text-red-700 font-medium">
            You have exceeded your monthly budget by {formatCurrency(Math.abs(remaining))}
          </span>
        </div>
      )}
      {isWarning && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-2">
          <WarningIcon />
          <span className="text-sm text-yellow-700 font-medium">
            You are approaching your budget limit ({percentage.toFixed(0)}% used)
          </span>
        </div>
      )}

      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">
            <span className={isOverBudget ? 'text-red-600 font-semibold' : 'font-semibold'}>
              {formatCurrency(totalSpent)}
            </span>
            {' spent'}
          </span>
          <span className="text-gray-600">
            of {formatCurrency(totalBudget)}
          </span>
        </div>
        <div
          className="w-full h-3 bg-gray-200 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={Math.round(percentage)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Monthly budget: ${percentage.toFixed(0)}% used`}
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ease-out ${statusColor}`}
            style={{ width: `${displayPercentage}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{percentage.toFixed(1)}% used</span>
          <span>
            {remaining >= 0 ? (
              <>{formatCurrency(remaining)} remaining</>
            ) : (
              <span className="text-red-600">{formatCurrency(Math.abs(remaining))} over budget</span>
            )}
          </span>
        </div>
      </div>
    </Card>
  );
}

/**
 * Set Budget Button component (shown when no budget is configured)
 */
interface SetBudgetButtonProps {
  onClick: () => void;
}

function SetBudgetButton({ onClick }: SetBudgetButtonProps): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="text-center py-4">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary-50 flex items-center justify-center">
          <DollarSign className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-lg font-semibold text-gray-900 mb-2">
          Set Your Monthly Budget
        </h2>
        <p className="text-gray-500 text-sm mb-4 max-w-md mx-auto">
          Track your overall spending by setting a monthly budget. Get alerts when you are approaching or exceeding your limit.
        </p>
        <Button variant="primary" onClick={onClick}>
          Set Budget
        </Button>
      </div>
    </Card>
  );
}

/**
 * Budget Form Modal component
 */
interface BudgetFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (amount: number) => Promise<void>;
  currentBudget: number | null;
  isSubmitting: boolean;
}

function BudgetFormModal({
  isOpen,
  onClose,
  onSubmit,
  currentBudget,
  isSubmitting,
}: BudgetFormModalProps): React.ReactElement {
  const [budgetAmount, setBudgetAmount] = useState<string>(
    currentBudget !== null ? currentBudget.toString() : ''
  );
  const [error, setError] = useState<string | null>(null);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setBudgetAmount(currentBudget !== null ? currentBudget.toString() : '');
      setError(null);
    }
  }, [isOpen, currentBudget]);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError(null);

    const amount = parseFloat(budgetAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid budget amount greater than 0');
      return;
    }

    try {
      await onSubmit(amount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save budget');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={currentBudget !== null ? 'Edit Monthly Budget' : 'Set Monthly Budget'}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Input
            label="Budget Amount"
            type="number"
            value={budgetAmount}
            onChange={(e) => setBudgetAmount(e.target.value)}
            placeholder="Enter amount (e.g., 2000)"
            min="0.01"
            step="0.01"
            leftIcon={<DollarSign className="w-4 h-4" />}
            error={error || undefined}
            fullWidth
            autoFocus
          />
          <p className="mt-1 text-xs text-gray-500">
            Set your total spending limit for this month
          </p>
        </div>
        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            fullWidth
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            fullWidth
            isLoading={isSubmitting}
          >
            {currentBudget !== null ? 'Update Budget' : 'Set Budget'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Dashboard homepage component
 *
 * Displays:
 * - Total monthly budget progress
 * - Spending summary for the current month
 * - Pie chart showing spending by category
 * - Budget tracking for categories with budgets
 * - List of 5 most recent expenses
 * - Floating action button to add new expense
 */
export default function Home(): React.ReactElement {
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [categoryData, setCategoryData] = useState<CategorySpendingData[]>([]);
  const [recentExpenses, setRecentExpenses] = useState<ExpenseWithCategory[]>([]);
  const [budgetData, setBudgetData] = useState<BudgetDisplayData[]>([]);
  const [totalBudget, setTotalBudget] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isSubmittingBudget, setIsSubmittingBudget] = useState(false);

  const fetchDashboardData = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      // Get current month in YYYY-MM format
      const currentMonth = format(new Date(), 'yyyy-MM');

      // Fetch all data in parallel
      const [summaryRes, categoryRes, expensesRes, categoriesRes, budgetRes] = await Promise.all([
        fetch('/api/reports/summary'),
        fetch('/api/reports/by-category'),
        fetch('/api/expenses?limit=5'),
        fetch('/api/categories'),
        fetch(`/api/budgets?month=${currentMonth}`),
      ]);

      // Parse responses
      const summaryJson: SummaryResponse = await summaryRes.json();
      const categoryJson: CategoryResponse = await categoryRes.json();
      const expensesJson: ExpensesResponse = await expensesRes.json();
      const categoriesJson: CategoriesResponse = await categoriesRes.json();
      const budgetJson: BudgetResponse = await budgetRes.json();

      // Check for errors
      if (!summaryRes.ok || !summaryJson.success) {
        throw new Error('Failed to fetch summary data');
      }

      if (!categoryRes.ok || !categoryJson.success) {
        throw new Error('Failed to fetch category data');
      }

      if (!expensesRes.ok || !expensesJson.success) {
        throw new Error('Failed to fetch recent expenses');
      }

      if (!categoriesRes.ok || !categoriesJson.success) {
        throw new Error('Failed to fetch categories');
      }

      // Handle budget - 404 means no budget set, which is OK
      if (budgetRes.ok && budgetJson.success) {
        setTotalBudget(budgetJson.data.totalBudget);
      } else {
        setTotalBudget(null);
      }

      // Update state with fetched data
      setSummaryData(summaryJson.data);

      // Transform category data to match SpendingByCategory component props
      const transformedCategoryData: CategorySpendingData[] = categoryJson.data.map(
        (cat) => ({
          categoryName: cat.categoryName,
          color: cat.color,
          totalSpent: cat.totalSpent,
          percentage: cat.percentage,
        })
      );
      setCategoryData(transformedCategoryData);

      setRecentExpenses(expensesJson.data);

      // Build budget display data by matching categories with budgets to spending data
      const spendingMap = new Map<string, number>(
        categoryJson.data.map((cat) => [cat.categoryId, cat.totalSpent])
      );

      const budgetDisplayData: BudgetDisplayData[] = categoriesJson.data
        .filter((cat) => cat.budget !== null && cat.budget !== undefined)
        .map((cat) => ({
          categoryId: cat.id,
          categoryName: cat.name,
          color: cat.color,
          spent: spendingMap.get(cat.id) || 0,
          budget: cat.budget as number,
        }))
        .sort((a, b) => {
          // Sort by percentage used (descending) so most concerning budgets appear first
          const aPercentage = a.budget > 0 ? (a.spent / a.budget) * 100 : 0;
          const bPercentage = b.budget > 0 ? (b.spent / b.budget) * 100 : 0;
          return bPercentage - aPercentage;
        });

      setBudgetData(budgetDisplayData);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleSetBudget = async (amount: number): Promise<void> => {
    setIsSubmittingBudget(true);

    try {
      const currentMonth = format(new Date(), 'yyyy-MM');

      const response = await fetch('/api/budgets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          month: currentMonth,
          totalBudget: amount,
        }),
      });

      const result: BudgetResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error?.message || 'Failed to save budget');
      }

      // Close modal and refetch data
      setIsBudgetModalOpen(false);
      await fetchDashboardData();
    } finally {
      setIsSubmittingBudget(false);
    }
  };

  // Error state
  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-6">
        <Card padding="lg" shadow="md" rounded="lg">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
              <svg
                className="w-8 h-8 text-red-500"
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
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              Something went wrong
            </h2>
            <p className="text-gray-500 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center px-4 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track your spending and manage your expenses
          </p>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Total Monthly Budget - Full Width */}
          <div className="lg:col-span-2">
            {isLoading ? (
              <TotalBudgetSkeleton />
            ) : totalBudget !== null && summaryData ? (
              <TotalBudgetProgress
                totalSpent={summaryData.totalSpent}
                totalBudget={totalBudget}
                onEditClick={() => setIsBudgetModalOpen(true)}
              />
            ) : (
              <SetBudgetButton onClick={() => setIsBudgetModalOpen(true)} />
            )}
          </div>

          {/* Spending Summary Card */}
          <div className="lg:col-span-1">
            {isLoading ? (
              <SummarySkeleton />
            ) : summaryData ? (
              <SpendingSummary
                totalSpent={summaryData.totalSpent}
                expenseCount={summaryData.expenseCount}
                averageExpense={summaryData.averageExpense}
              />
            ) : (
              <SpendingSummary totalSpent={0} expenseCount={0} averageExpense={0} />
            )}
          </div>

          {/* Spending By Category Chart */}
          <div className="lg:col-span-1">
            {isLoading ? (
              <ChartSkeleton />
            ) : (
              <SpendingByCategory data={categoryData} />
            )}
          </div>

          {/* Budget Tracking Section */}
          <div className="lg:col-span-2">
            {isLoading ? (
              <BudgetTrackingSkeleton />
            ) : (
              <Card padding="lg" shadow="md" rounded="lg">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Budget Tracking
                </h2>
                {budgetData.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                      <svg
                        className="w-6 h-6 text-gray-400"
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
                    <p className="text-gray-500 text-sm">
                      No budgets configured yet.
                    </p>
                    <p className="text-gray-400 text-xs mt-1">
                      Set budgets for your categories to track spending limits.
                    </p>
                    <Link
                      href="/categories"
                      className="inline-flex items-center mt-4 text-sm text-primary hover:text-primary-700 font-medium"
                    >
                      Manage Categories
                      <svg
                        className="w-4 h-4 ml-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {budgetData.map((item) => (
                      <BudgetProgress
                        key={item.categoryId}
                        categoryName={item.categoryName}
                        spent={item.spent}
                        budget={item.budget}
                        color={item.color}
                      />
                    ))}
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Recent Expenses - Full Width on Large Screens */}
          <div className="lg:col-span-2">
            {isLoading ? (
              <RecentExpensesSkeleton />
            ) : (
              <RecentExpenses expenses={recentExpenses} />
            )}
          </div>
        </div>
      </div>

      {/* Floating Action Button - Add Expense */}
      <Link
        href="/expenses/new"
        className="fixed bottom-6 right-6 flex items-center justify-center w-14 h-14 bg-primary text-white rounded-full shadow-lg hover:bg-primary-700 hover:shadow-xl transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:w-auto sm:h-auto sm:px-5 sm:py-3 sm:rounded-lg"
        aria-label="Add new expense"
      >
        <Plus size={24} className="sm:mr-2" aria-hidden="true" />
        <span className="hidden sm:inline font-medium">Add Expense</span>
      </Link>

      {/* Budget Form Modal */}
      <BudgetFormModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        onSubmit={handleSetBudget}
        currentBudget={totalBudget}
        isSubmitting={isSubmittingBudget}
      />
    </main>
  );
}
