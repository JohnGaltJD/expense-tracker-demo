'use client';

import { useCallback, useId, type ChangeEvent } from 'react';
import CategoryIcon from '@/components/categories/CategoryIcon';
import type { CategoryOption } from '@/types/category';

export interface CategorySelectorProps {
  /** The selected category ID */
  value?: string;
  /** Callback when the category changes */
  onChange?: (categoryId: string) => void;
  /** Array of category options to display */
  categories: CategoryOption[];
  /** Label text for the select */
  label?: string;
  /** Error message to display */
  error?: string;
  /** Whether the select is disabled */
  disabled?: boolean;
  /** Whether the select is required */
  required?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Placeholder text when no selection */
  placeholder?: string;
  /** Input name attribute */
  name?: string;
  /** Whether the select should take full width */
  fullWidth?: boolean;
}

/**
 * CategorySelector component for selecting a category from a dropdown.
 * Displays each category with its icon and name.
 * Works as a controlled component compatible with React Hook Form.
 *
 * @example
 * // Basic usage
 * <CategorySelector
 *   value={selectedCategoryId}
 *   onChange={(id) => setSelectedCategoryId(id)}
 *   categories={categories}
 *   label="Category"
 * />
 *
 * @example
 * // With React Hook Form Controller
 * <Controller
 *   name="categoryId"
 *   control={control}
 *   render={({ field }) => (
 *     <CategorySelector
 *       value={field.value}
 *       onChange={field.onChange}
 *       categories={categories}
 *       error={errors.categoryId?.message}
 *     />
 *   )}
 * />
 */
export default function CategorySelector({
  value = '',
  onChange,
  categories,
  label,
  error,
  disabled = false,
  required = false,
  className = '',
  placeholder = 'Select a category',
  name,
  fullWidth = false,
}: CategorySelectorProps): React.JSX.Element {
  const selectId = useId();

  // Handle select change
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const newValue = event.target.value;
      if (onChange) {
        onChange(newValue);
      }
    },
    [onChange]
  );

  // Find the selected category for displaying the icon preview
  const selectedCategory = categories.find((cat) => cat.id === value);

  // Build class strings following the Input/DatePicker pattern
  const baseSelectClasses =
    'block rounded-md border shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 appearance-none bg-white';

  const selectStateClasses = error
    ? 'border-danger text-danger-900 focus:border-danger focus:ring-danger-500'
    : 'border-gray-300 text-gray-900 focus:border-primary focus:ring-primary-500';

  // Add padding for the icon on the left and dropdown arrow on the right
  const selectPaddingClasses = selectedCategory ? 'pl-10 pr-8 py-2' : 'pl-3 pr-8 py-2';

  const selectClasses = [
    baseSelectClasses,
    selectStateClasses,
    selectPaddingClasses,
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const wrapperClasses = fullWidth ? 'w-full' : '';

  return (
    <div className={wrapperClasses}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {/* Selected category icon preview */}
        {selectedCategory && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <CategoryIcon
              iconName={selectedCategory.icon}
              color={selectedCategory.color}
              size={20}
            />
          </div>
        )}
        <select
          id={selectId}
          name={name}
          value={value}
          onChange={handleChange}
          disabled={disabled}
          required={required}
          className={selectClasses}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${selectId}-error` : undefined}
        >
          <option value="">{placeholder}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {/* Dropdown arrow indicator */}
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <svg
            className="h-4 w-4 text-gray-400"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      </div>
      {error && (
        <p
          id={`${selectId}-error`}
          className="mt-1 text-sm text-danger"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

CategorySelector.displayName = 'CategorySelector';
