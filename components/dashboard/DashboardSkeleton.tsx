import Card from '@/components/ui/Card';
import { Skeleton, SkeletonAvatar } from '@/components/ui/Skeleton';

/**
 * Skeleton for the Total Monthly Budget card
 */
function BudgetCardSkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex items-center justify-between mb-4">
        {/* Title with icon */}
        <div className="flex items-center gap-2">
          <Skeleton variant="circular" width="w-5" height="h-5" />
          <Skeleton variant="text" width="w-32" height="h-6" />
        </div>
        {/* Edit button skeleton */}
        <Skeleton variant="text" width="w-20" height="h-5" />
      </div>

      {/* Progress bar section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Skeleton variant="text" width="w-24" height="h-4" />
          <Skeleton variant="text" width="w-20" height="h-4" />
        </div>
        <Skeleton variant="rectangular" width="w-full" height="h-3" className="rounded-full" />
        <div className="flex items-center justify-between">
          <Skeleton variant="text" width="w-16" height="h-3" />
          <Skeleton variant="text" width="w-24" height="h-3" />
        </div>
      </div>
    </Card>
  );
}

/**
 * Skeleton for the Spending Summary card
 */
function SpendingSummarySkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex flex-col space-y-4">
        {/* Label */}
        <Skeleton variant="text" width="w-40" height="h-4" />

        {/* Total spent - large number */}
        <Skeleton variant="text" width="w-48" height="h-12" />

        {/* Secondary stats */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6 space-y-2 sm:space-y-0 pt-2 border-t border-gray-100">
          <div className="flex items-center space-x-2">
            <Skeleton variant="text" width="w-16" height="h-4" />
            <Skeleton variant="text" width="w-8" height="h-4" />
          </div>
          <div className="flex items-center space-x-2">
            <Skeleton variant="text" width="w-16" height="h-4" />
            <Skeleton variant="text" width="w-16" height="h-4" />
          </div>
        </div>
      </div>
    </Card>
  );
}

/**
 * Skeleton for the Spending By Category pie chart card
 */
function SpendingByCategorySkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      <div className="flex flex-col">
        {/* Header */}
        <Skeleton variant="text" width="w-40" height="h-6" className="mb-4" />

        {/* Pie Chart placeholder */}
        <div className="w-full h-64 sm:h-80 flex items-center justify-center">
          <Skeleton variant="circular" width="w-48" height="h-48" />
        </div>

        {/* Summary Stats skeleton */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-4 border-t border-gray-100">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex items-center space-x-2">
              <Skeleton variant="circular" width="w-3" height="h-3" />
              <div className="min-w-0 flex-1">
                <Skeleton variant="text" width="w-16" height="h-3" className="mb-1" />
                <Skeleton variant="text" width="w-20" height="h-4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

/**
 * Skeleton for a single budget progress item
 */
function BudgetProgressItemSkeleton(): React.ReactElement {
  return (
    <div className="w-full">
      {/* Header: Category name with color dot */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center space-x-2 min-w-0">
          <Skeleton variant="circular" width="w-3" height="h-3" />
          <Skeleton variant="text" width="w-24" height="h-4" />
        </div>
        <Skeleton variant="text" width="w-8" height="h-4" />
      </div>

      {/* Progress bar */}
      <Skeleton variant="rectangular" width="w-full" height="h-2" className="rounded-full" />

      {/* Footer: Spent / Budget amounts */}
      <div className="flex justify-between mt-1">
        <Skeleton variant="text" width="w-20" height="h-3" />
        <Skeleton variant="text" width="w-16" height="h-3" />
      </div>
    </div>
  );
}

/**
 * Skeleton for the Budget Tracking section
 */
function BudgetTrackingSkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      {/* Header */}
      <Skeleton variant="text" width="w-32" height="h-6" className="mb-4" />

      {/* Budget progress items grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <BudgetProgressItemSkeleton key={index} />
        ))}
      </div>
    </Card>
  );
}

/**
 * Skeleton for a single recent expense item
 */
function RecentExpenseItemSkeleton(): React.ReactElement {
  return (
    <div className="flex items-center gap-4 p-3 -mx-3 rounded-lg">
      {/* Category Icon */}
      <SkeletonAvatar size="md" />

      {/* Expense Info */}
      <div className="flex-1 min-w-0">
        <Skeleton variant="text" width="w-3/4" height="h-5" className="mb-1" />
        <div className="flex items-center gap-2">
          <Skeleton variant="rectangular" width="w-16" height="h-5" className="rounded-full" />
          <Skeleton variant="text" width="w-20" height="h-4" />
        </div>
      </div>

      {/* Amount */}
      <Skeleton variant="text" width="w-16" height="h-5" />
    </div>
  );
}

/**
 * Skeleton for the Recent Expenses card
 */
function RecentExpensesSkeleton(): React.ReactElement {
  return (
    <Card padding="lg" shadow="md" rounded="lg">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <Skeleton variant="text" width="w-32" height="h-6" />
        <Skeleton variant="text" width="w-16" height="h-4" />
      </div>

      {/* Content - expense items */}
      <div className="space-y-1">
        {Array.from({ length: 5 }).map((_, index) => (
          <RecentExpenseItemSkeleton key={index} />
        ))}
      </div>
    </Card>
  );
}

/**
 * Props for DashboardSkeleton
 */
export interface DashboardSkeletonProps {
  /** Optional className for the container */
  className?: string;
}

/**
 * DashboardSkeleton component
 *
 * Displays a full skeleton loading state for the dashboard.
 * Matches the layout of DashboardClient component with all sections:
 * - Monthly Budget (full width)
 * - Spending Summary (left column)
 * - Spending By Category pie chart (right column)
 * - Budget Tracking (full width)
 * - Recent Expenses (full width)
 *
 * Uses Tailwind animate-pulse for smooth loading animation.
 * Provides good perceived performance while data is loading.
 *
 * @example
 * ```tsx
 * // Use as loading state while fetching dashboard data
 * {isLoading ? <DashboardSkeleton /> : <DashboardClient {...data} />}
 * ```
 */
export default function DashboardSkeleton({
  className = '',
}: DashboardSkeletonProps): React.ReactElement {
  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 ${className}`}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Total Monthly Budget - Full Width */}
        <div className="lg:col-span-2">
          <BudgetCardSkeleton />
        </div>

        {/* Spending Summary Card */}
        <div className="lg:col-span-1">
          <SpendingSummarySkeleton />
        </div>

        {/* Spending By Category Chart */}
        <div className="lg:col-span-1">
          <SpendingByCategorySkeleton />
        </div>

        {/* Budget Tracking Section */}
        <div className="lg:col-span-2">
          <BudgetTrackingSkeleton />
        </div>

        {/* Recent Expenses - Full Width */}
        <div className="lg:col-span-2">
          <RecentExpensesSkeleton />
        </div>
      </div>
    </div>
  );
}
