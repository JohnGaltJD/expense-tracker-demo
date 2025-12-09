'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import SpendingSummary from '@/components/dashboard/SpendingSummary';
import SpendingByCategory, {
  type CategorySpendingData,
} from '@/components/dashboard/SpendingByCategory';
import RecentExpenses from '@/components/dashboard/RecentExpenses';
import BudgetProgress from '@/components/dashboard/BudgetProgress';
import Card from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { formatCurrency } from '@/lib/utils/currency';
import { toast } from '@/lib/utils/toast';
import type {
  DashboardSummaryData,
  DashboardCategoryData,
  DashboardExpense,
  BudgetDisplayData,
} from '@/lib/dashboard';

/**
 * API response structure for budget endpoint
 */
interface BudgetResponse {
  success: boolean;
  data: {
    id: string;
    month: string;
    totalBudget: number;
    createdAt: string;
  };
  error?: {
    code: string;
    message: string;
  };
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
  const percentage =
    totalBudget > 0
      ? (totalSpent / totalBudget) * 100
      : totalSpent > 0
        ? 100
        : 0;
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
            You have exceeded your monthly budget by{' '}
            {formatCurrency(Math.abs(remaining))}
          </span>
        </div>
      )}
      {isWarning && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-2">
          <WarningIcon />
          <span className="text-sm text-yellow-700 font-medium">
            You are approaching your budget limit ({percentage.toFixed(0)}%
            used)
          </span>
        </div>
      )}

      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">
            <span
              className={
                isOverBudget ? 'text-red-600 font-semibold' : 'font-semibold'
              }
            >
              {formatCurrency(totalSpent)}
            </span>
            {' spent'}
          </span>
          <span className="text-gray-600">of {formatCurrency(totalBudget)}</span>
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
              <span className="text-red-600">
                {formatCurrency(Math.abs(remaining))} over budget
              </span>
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
          Track your overall spending by setting a monthly budget. Get alerts
          when you are approaching or exceeding your limit.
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
  const handleOpen = (): void => {
    setBudgetAmount(currentBudget !== null ? currentBudget.toString() : '');
    setError(null);
  };

  // Call handleOpen when isOpen changes to true
  if (isOpen && budgetAmount === '' && currentBudget !== null) {
    handleOpen();
  }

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
 * Props for DashboardClient component
 */
export interface DashboardClientProps {
  /** Summary data for spending overview */
  summary: DashboardSummaryData;
  /** Category spending data for pie chart */
  categorySpending: DashboardCategoryData[];
  /** Recent expenses (limited to 5) */
  recentExpenses: DashboardExpense[];
  /** Budget data for category tracking */
  budgetData: BudgetDisplayData[];
  /** Total monthly budget (null if not set) */
  initialTotalBudget: number | null;
}

/**
 * Dashboard Client Component
 *
 * Handles interactive UI elements for the dashboard:
 * - Budget modal for setting/editing monthly budget
 * - Floating action button for adding expenses
 *
 * Receives pre-fetched data from the Server Component parent
 * to minimize client-side data fetching and improve performance.
 */
export default function DashboardClient({
  summary,
  categorySpending,
  recentExpenses,
  budgetData,
  initialTotalBudget,
}: DashboardClientProps): React.ReactElement {
  const router = useRouter();
  const [totalBudget, setTotalBudget] = useState<number | null>(
    initialTotalBudget
  );
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isSubmittingBudget, setIsSubmittingBudget] = useState(false);

  // Transform category spending to match SpendingByCategory component props
  const chartData: CategorySpendingData[] = categorySpending;

  // Transform expenses to match RecentExpenses component props
  // The DashboardExpense type is compatible with ExpenseWithCategory
  const expenseData = recentExpenses.map((expense) => ({
    ...expense,
    amount: expense.amount as unknown as import('@prisma/client').Prisma.Decimal,
    date: new Date(expense.date),
    createdAt: new Date(expense.createdAt),
    updatedAt: new Date(expense.updatedAt),
    category: {
      ...expense.category,
      budget: expense.category.budget as unknown as import('@prisma/client').Prisma.Decimal | null,
      createdAt: new Date(expense.category.createdAt),
      updatedAt: new Date(expense.category.createdAt),
    },
  }));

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
        const errorMessage = result.error?.message || 'Failed to save budget';
        toast.error(errorMessage);
        throw new Error(errorMessage);
      }

      // Update local state
      setTotalBudget(amount);
      setIsBudgetModalOpen(false);
      toast.success('Budget saved successfully');

      // Refresh the page data (triggers server-side re-fetch)
      router.refresh();
    } catch (err) {
      // Only log to console for debugging, toast is already shown above
      console.error('Error saving budget:', err);
      // Re-throw to let the form error handler catch it
      throw err;
    } finally {
      setIsSubmittingBudget(false);
    }
  };

  return (
    <>
      {/* Dashboard Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Total Monthly Budget - Full Width */}
          <div className="lg:col-span-2">
            {totalBudget !== null ? (
              <TotalBudgetProgress
                totalSpent={summary.totalSpent}
                totalBudget={totalBudget}
                onEditClick={() => setIsBudgetModalOpen(true)}
              />
            ) : (
              <SetBudgetButton onClick={() => setIsBudgetModalOpen(true)} />
            )}
          </div>

          {/* Spending Summary Card */}
          <div className="lg:col-span-1">
            <SpendingSummary
              totalSpent={summary.totalSpent}
              expenseCount={summary.expenseCount}
              averageExpense={summary.averageExpense}
            />
          </div>

          {/* Spending By Category Chart */}
          <div className="lg:col-span-1">
            <SpendingByCategory data={chartData} />
          </div>

          {/* Budget Tracking Section */}
          <div className="lg:col-span-2">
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
          </div>

          {/* Recent Expenses - Full Width on Large Screens */}
          <div className="lg:col-span-2">
            <RecentExpenses expenses={expenseData} />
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
    </>
  );
}
