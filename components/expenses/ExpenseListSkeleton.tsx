import Card from '@/components/ui/Card';
import { Skeleton, SkeletonAvatar } from '@/components/ui/Skeleton';

/**
 * Props for ExpenseListItemSkeleton
 */
export interface ExpenseListItemSkeletonProps {
  /** Optional className for the container */
  className?: string;
}

/**
 * Skeleton for a single expense list item
 * Matches the layout of ExpenseListItem component
 */
export function ExpenseListItemSkeleton({
  className = '',
}: ExpenseListItemSkeletonProps): React.ReactElement {
  return (
    <Card
      padding="none"
      shadow="sm"
      className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 ${className}`}
    >
      {/* Main content row */}
      <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
        {/* Category Icon Skeleton */}
        <div className="flex-shrink-0">
          <SkeletonAvatar size="lg" />
        </div>

        {/* Expense Info Skeleton */}
        <div className="flex-1 min-w-0">
          {/* Top row: Description and Amount */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
            <div className="min-w-0 flex-1">
              {/* Description skeleton */}
              <Skeleton variant="text" width="w-3/4" height="h-5" className="mb-2" />
              {/* Category badge and date skeleton */}
              <div className="flex items-center gap-2">
                <Skeleton variant="rectangular" width="w-20" height="h-5" className="rounded-full" />
                <Skeleton variant="text" width="w-24" height="h-4" />
              </div>
            </div>

            {/* Amount skeleton */}
            <Skeleton variant="text" width="w-20" height="h-6" className="mt-2 sm:mt-0" />
          </div>
        </div>
      </div>

      {/* Actions Skeleton */}
      <div className="flex items-center gap-2 mt-4 sm:mt-0 sm:ml-4 flex-shrink-0">
        <Skeleton variant="rectangular" width="w-16" height="h-8" className="rounded-lg" />
        <Skeleton variant="rectangular" width="w-16" height="h-8" className="rounded-lg" />
      </div>
    </Card>
  );
}

/**
 * Props for ExpenseListSkeleton
 */
export interface ExpenseListSkeletonProps {
  /** Number of skeleton items to display */
  itemCount?: number;
  /** Whether to show the pagination skeleton */
  showPagination?: boolean;
  /** Optional className for the container */
  className?: string;
}

/**
 * ExpenseListSkeleton component
 *
 * Displays skeleton loading state for the expense list.
 * Matches the layout of ExpenseList component with configurable
 * number of items and optional pagination skeleton.
 *
 * Uses Tailwind animate-pulse for smooth loading animation.
 *
 * @example
 * ```tsx
 * // Default with 5 items and pagination
 * <ExpenseListSkeleton />
 *
 * // Custom item count
 * <ExpenseListSkeleton itemCount={3} />
 *
 * // Without pagination
 * <ExpenseListSkeleton showPagination={false} />
 * ```
 */
export default function ExpenseListSkeleton({
  itemCount = 5,
  showPagination = true,
  className = '',
}: ExpenseListSkeletonProps): React.ReactElement {
  return (
    <div className={className}>
      {/* Expense Items Skeleton */}
      <div className="grid gap-4" role="list" aria-label="Loading expenses">
        {Array.from({ length: itemCount }).map((_, index) => (
          <div key={index} role="listitem">
            <ExpenseListItemSkeleton />
          </div>
        ))}
      </div>

      {/* Pagination Controls Skeleton */}
      {showPagination && (
        <div className="mt-4">
          <Card padding="none" shadow="sm">
            <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
              {/* Mobile pagination skeleton */}
              <div className="flex flex-1 justify-between sm:hidden">
                <Skeleton variant="rectangular" width="w-20" height="h-8" className="rounded-lg" />
                <Skeleton variant="text" width="w-16" height="h-5" />
                <Skeleton variant="rectangular" width="w-20" height="h-8" className="rounded-lg" />
              </div>

              {/* Desktop pagination skeleton */}
              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <Skeleton variant="text" width="w-48" height="h-5" />
                <div className="flex gap-0">
                  <Skeleton
                    variant="rectangular"
                    width="w-24"
                    height="h-9"
                    className="rounded-l-md rounded-r-none"
                  />
                  <Skeleton
                    variant="rectangular"
                    width="w-20"
                    height="h-9"
                    className="rounded-r-md rounded-l-none"
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
