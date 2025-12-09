/**
 * Date formatting utilities using date-fns
 *
 * Provides consistent date formatting across the application
 * using the date-fns library for reliable date manipulation.
 */

import { format, isValid, parseISO } from 'date-fns';

/**
 * Formats a date in 'MMM d, yyyy' format (e.g., 'Jan 15, 2025')
 *
 * @param date - The date to format (Date object or ISO string)
 * @returns Formatted date string or empty string if invalid
 *
 * @example
 * formatDate(new Date('2025-01-15')) // Returns 'Jan 15, 2025'
 * formatDate('2025-01-15') // Returns 'Jan 15, 2025'
 */
export function formatDate(date: Date | string): string {
  const dateObj = normalizeDate(date);
  if (!dateObj) {
    return '';
  }
  return format(dateObj, 'MMM d, yyyy');
}

/**
 * Formats a date in short format 'MM/dd/yyyy' (e.g., '01/15/2025')
 *
 * @param date - The date to format (Date object or ISO string)
 * @returns Formatted date string or empty string if invalid
 *
 * @example
 * formatShortDate(new Date('2025-01-15')) // Returns '01/15/2025'
 * formatShortDate('2025-01-15') // Returns '01/15/2025'
 */
export function formatShortDate(date: Date | string): string {
  const dateObj = normalizeDate(date);
  if (!dateObj) {
    return '';
  }
  return format(dateObj, 'MM/dd/yyyy');
}

/**
 * Formats a date to show only month and year 'MMM yyyy' (e.g., 'Jan 2025')
 *
 * @param date - The date to format (Date object or ISO string)
 * @returns Formatted month/year string or empty string if invalid
 *
 * @example
 * formatMonthYear(new Date('2025-01-15')) // Returns 'Jan 2025'
 * formatMonthYear('2025-01-15') // Returns 'Jan 2025'
 */
export function formatMonthYear(date: Date | string): string {
  const dateObj = normalizeDate(date);
  if (!dateObj) {
    return '';
  }
  return format(dateObj, 'MMM yyyy');
}

/**
 * Formats a date for display in a relative context
 * Uses 'EEEE, MMMM d' format (e.g., 'Wednesday, January 15')
 *
 * @param date - The date to format (Date object or ISO string)
 * @returns Formatted date string or empty string if invalid
 *
 * @example
 * formatLongDate(new Date('2025-01-15')) // Returns 'Wednesday, January 15'
 */
export function formatLongDate(date: Date | string): string {
  const dateObj = normalizeDate(date);
  if (!dateObj) {
    return '';
  }
  return format(dateObj, 'EEEE, MMMM d');
}

/**
 * Formats a date as an ISO date string 'yyyy-MM-dd' (e.g., '2025-01-15')
 * Useful for form inputs and API payloads
 *
 * @param date - The date to format (Date object or ISO string)
 * @returns ISO date string or empty string if invalid
 *
 * @example
 * formatISODate(new Date('2025-01-15')) // Returns '2025-01-15'
 */
export function formatISODate(date: Date | string): string {
  const dateObj = normalizeDate(date);
  if (!dateObj) {
    return '';
  }
  return format(dateObj, 'yyyy-MM-dd');
}

/**
 * Normalizes a date input (Date object or string) to a Date object
 * Handles both Date objects and ISO date strings
 *
 * @param date - The date to normalize
 * @returns Valid Date object or null if invalid
 *
 * @internal
 */
function normalizeDate(date: Date | string): Date | null {
  if (!date) {
    return null;
  }

  let dateObj: Date;

  if (typeof date === 'string') {
    // Try parsing as ISO string first
    dateObj = parseISO(date);
  } else {
    dateObj = date;
  }

  // Validate the date
  if (!isValid(dateObj)) {
    return null;
  }

  return dateObj;
}

/**
 * Checks if a date value is valid
 *
 * @param date - The date to validate (Date object or ISO string)
 * @returns True if the date is valid, false otherwise
 *
 * @example
 * isValidDate(new Date('2025-01-15')) // Returns true
 * isValidDate('invalid') // Returns false
 * isValidDate(new Date('Invalid Date')) // Returns false
 */
export function isValidDate(date: Date | string): boolean {
  return normalizeDate(date) !== null;
}
