'use client';

import { useCallback, useId, useMemo, type ChangeEvent } from 'react';

export interface DatePickerProps {
  /** The selected date value */
  value?: Date;
  /** Callback when the date changes */
  onChange?: (date: Date) => void;
  /** Label text for the input */
  label?: string;
  /** Error message to display */
  error?: string;
  /** Whether the input is disabled */
  disabled?: boolean;
  /** Whether the input is required */
  required?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Minimum date allowed */
  min?: Date;
  /** Maximum date allowed */
  max?: Date;
  /** Input name attribute */
  name?: string;
  /** Whether the input should take full width */
  fullWidth?: boolean;
}

/**
 * Formats a Date object to YYYY-MM-DD string for HTML5 date input
 */
function formatDateToInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string to a Date object
 */
function parseInputValueToDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * DatePicker component using HTML5 native date input
 * Defaults to today's date if no value is provided
 */
export default function DatePicker({
  value,
  onChange,
  label,
  error,
  disabled = false,
  required = false,
  className = '',
  min,
  max,
  name,
  fullWidth = false,
}: DatePickerProps): React.JSX.Element {
  const inputId = useId();

  // Default to today's date if no value provided
  const effectiveValue = useMemo(() => {
    return value ?? new Date();
  }, [value]);

  // Format the date for the input
  const inputValue = useMemo(() => {
    return formatDateToInputValue(effectiveValue);
  }, [effectiveValue]);

  // Handle input change
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const newValue = event.target.value;
      if (newValue && onChange) {
        const newDate = parseInputValueToDate(newValue);
        onChange(newDate);
      }
    },
    [onChange]
  );

  // Format min/max dates if provided
  const minValue = min ? formatDateToInputValue(min) : undefined;
  const maxValue = max ? formatDateToInputValue(max) : undefined;

  // Build class strings
  const baseInputClasses =
    'block rounded-md border shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500';

  const inputStateClasses = error
    ? 'border-danger text-danger-900 focus:border-danger focus:ring-danger-500'
    : 'border-gray-300 text-gray-900 focus:border-primary focus:ring-primary-500';

  const inputPaddingClasses = 'px-3 py-2';

  const inputClasses = [
    baseInputClasses,
    inputStateClasses,
    inputPaddingClasses,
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
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </label>
      )}
      <input
        type="date"
        id={inputId}
        name={name}
        value={inputValue}
        onChange={handleChange}
        disabled={disabled}
        required={required}
        min={minValue}
        max={maxValue}
        className={inputClasses}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${inputId}-error` : undefined}
      />
      {error && (
        <p
          id={`${inputId}-error`}
          className="mt-1 text-sm text-danger"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

DatePicker.displayName = 'DatePicker';
