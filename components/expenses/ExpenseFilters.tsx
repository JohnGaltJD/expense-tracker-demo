'use client';

import { useCallback, useId } from 'react';
import DatePicker from '@/components/ui/DatePicker';
import CategorySelector from '@/components/categories/CategorySelector';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import type { ExpenseFilters as ExpenseFiltersType } from '@/types/expense';
import type { CategoryOption } from '@/types/category';

/**
 * Props for the ExpenseFilters component.
 */
export interface ExpenseFiltersProps {
  /** Current filter values */
  filters: ExpenseFiltersType;
  /** Callback when any filter value changes */
  onFilterChange: (filters: ExpenseFiltersType) => void;
  /** Available categories for the category filter */
  categories: CategoryOption[];
  /** Additional CSS classes */
  className?: string;
}

/**
 * Default filter values for resetting.
 */
const defaultFilters: ExpenseFiltersType = {
  categoryId: undefined,
  startDate: undefined,
  endDate: undefined,
  searchTerm: undefined,
};

/**
 * ExpenseFilters component for filtering expense lists.
 * Provides inputs for date range, category, and search term filters.
 * Mobile responsive with stacked layout on small screens.
 *
 * @example
 * // Basic usage
 * <ExpenseFilters
 *   filters={filters}
 *   onFilterChange={setFilters}
 *   categories={categories}
 * />
 */
export default function ExpenseFilters({
  filters,
  onFilterChange,
  categories,
  className = '',
}: ExpenseFiltersProps): React.JSX.Element {
  const filterId = useId();

  // Handle start date change
  const handleStartDateChange = useCallback(
    (date: Date) => {
      onFilterChange({
        ...filters,
        startDate: date,
      });
    },
    [filters, onFilterChange]
  );

  // Handle end date change
  const handleEndDateChange = useCallback(
    (date: Date) => {
      onFilterChange({
        ...filters,
        endDate: date,
      });
    },
    [filters, onFilterChange]
  );

  // Handle category change
  const handleCategoryChange = useCallback(
    (categoryId: string) => {
      onFilterChange({
        ...filters,
        categoryId: categoryId || undefined,
      });
    },
    [filters, onFilterChange]
  );

  // Handle search term change
  const handleSearchChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      onFilterChange({
        ...filters,
        searchTerm: value || undefined,
      });
    },
    [filters, onFilterChange]
  );

  // Handle clear filters
  const handleClearFilters = useCallback(() => {
    onFilterChange(defaultFilters);
  }, [onFilterChange]);

  // Determine if any filters are active
  const hasActiveFilters =
    filters.categoryId !== undefined ||
    filters.startDate !== undefined ||
    filters.endDate !== undefined ||
    (filters.searchTerm !== undefined && filters.searchTerm !== '');

  // Parse dates from filters (they could be Date or string)
  const startDateValue = filters.startDate
    ? filters.startDate instanceof Date
      ? filters.startDate
      : new Date(filters.startDate)
    : undefined;

  const endDateValue = filters.endDate
    ? filters.endDate instanceof Date
      ? filters.endDate
      : new Date(filters.endDate)
    : undefined;

  // Build wrapper classes
  const wrapperClasses = [
    'bg-white rounded-lg border border-gray-200 p-4 shadow-sm',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={wrapperClasses}>
      <div className="flex flex-col gap-4">
        {/* Filter title and clear button row */}
        <div className="flex items-center justify-between">
          <h3
            id={`${filterId}-title`}
            className="text-sm font-medium text-gray-700"
          >
            Filter Expenses
          </h3>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleClearFilters}
              aria-label="Clear all filters"
            >
              Clear Filters
            </Button>
          )}
        </div>

        {/* Filter inputs - responsive grid */}
        <div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          role="group"
          aria-labelledby={`${filterId}-title`}
        >
          {/* Search input */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Input
              type="text"
              label="Search"
              placeholder="Search expenses..."
              value={filters.searchTerm ?? ''}
              onChange={handleSearchChange}
              fullWidth
              leftIcon={
                <svg
                  className="h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                    clipRule="evenodd"
                  />
                </svg>
              }
            />
          </div>

          {/* Category selector */}
          <div>
            <CategorySelector
              value={filters.categoryId ?? ''}
              onChange={handleCategoryChange}
              categories={categories}
              label="Category"
              placeholder="All categories"
              fullWidth
            />
          </div>

          {/* Start date picker */}
          <div>
            <DatePicker
              value={startDateValue}
              onChange={handleStartDateChange}
              label="Start Date"
              max={endDateValue}
              fullWidth
            />
          </div>

          {/* End date picker */}
          <div>
            <DatePicker
              value={endDateValue}
              onChange={handleEndDateChange}
              label="End Date"
              min={startDateValue}
              fullWidth
            />
          </div>
        </div>
      </div>
    </div>
  );
}

ExpenseFilters.displayName = 'ExpenseFilters';
