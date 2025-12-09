import { Suspense } from 'react';
import Card from '@/components/ui/Card';
import DashboardClient from '@/components/dashboard/DashboardClient';
import { fetchDashboardData } from '@/lib/dashboard';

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
 * Loading state component for the entire dashboard
 */
function DashboardSkeleton(): React.ReactElement {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="lg:col-span-2">
          <TotalBudgetSkeleton />
        </div>
        <div className="lg:col-span-1">
          <SummarySkeleton />
        </div>
        <div className="lg:col-span-1">
          <ChartSkeleton />
        </div>
        <div className="lg:col-span-2">
          <BudgetTrackingSkeleton />
        </div>
        <div className="lg:col-span-2">
          <RecentExpensesSkeleton />
        </div>
      </div>
    </div>
  );
}

/**
 * Error state component shown when data fetching fails
 */
function ErrorState({ message }: { message: string }): React.ReactElement {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-center min-h-[60vh]">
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
          <p className="text-gray-500 mb-4">{message}</p>
          <a
            href="/"
            className="inline-flex items-center px-4 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
          >
            Try Again
          </a>
        </div>
      </Card>
    </div>
  );
}

/**
 * Async Server Component that fetches and renders dashboard data
 *
 * Performance optimizations applied:
 * - Server-side data fetching (no client-side fetch on mount)
 * - Parallel database queries with Promise.all
 * - Prisma aggregations instead of fetching all records
 * - Chart data limited to 100 categories (aggregated if more)
 * - Recent expenses limited to 5 with single query
 */
async function DashboardContent(): Promise<React.ReactElement> {
  const data = await fetchDashboardData();

  // Handle error state
  if (data.error) {
    return <ErrorState message={data.error} />;
  }

  return (
    <DashboardClient
      summary={data.summary}
      categorySpending={data.categorySpending}
      recentExpenses={data.recentExpenses}
      budgetData={data.budgetData}
      initialTotalBudget={data.totalBudget}
    />
  );
}

/**
 * Dashboard homepage component (Server Component)
 *
 * Displays:
 * - Total monthly budget progress
 * - Spending summary for the current month
 * - Pie chart showing spending by category
 * - Budget tracking for categories with budgets
 * - List of 5 most recent expenses
 * - Floating action button to add new expense
 *
 * Performance optimizations:
 * - Server Component for initial data fetch (no JavaScript for data fetching)
 * - Parallel database queries via Promise.all
 * - Prisma aggregations for efficient calculations
 * - Limited result sets (5 recent expenses, 100 max chart categories)
 * - Suspense boundary for streaming
 */
export default function Home(): React.ReactElement {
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

      {/* Dashboard Content with Suspense */}
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </main>
  );
}
