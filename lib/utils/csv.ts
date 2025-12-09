/**
 * CSV generation utilities for expense data export
 *
 * Provides functions to convert expense data into CSV format
 * with proper escaping and configurable field options.
 */

import { Decimal } from '@prisma/client/runtime/library';

/**
 * Expense with category for CSV generation
 * Represents an expense with its related category data
 */
export interface ExpenseWithCategory {
  id: string;
  amount: Decimal | number;
  description: string;
  categoryId: string;
  date: Date | string;
  notes: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  category: {
    id: string;
    name: string;
    color: string;
    icon: string;
    budget: Decimal | number | null;
    createdAt: Date | string;
  };
}

/**
 * Options for CSV generation
 */
export interface CSVOptions {
  /**
   * When true, includes all fields including IDs and timestamps.
   * When false (default), includes only: Date, Amount, Category, Description, Notes
   */
  includeAllFields?: boolean;
}

/**
 * Escapes a value for CSV format
 * - Wraps values containing commas, quotes, or newlines in double quotes
 * - Escapes double quotes by doubling them
 *
 * @param value - The value to escape
 * @returns The escaped CSV value
 *
 * @example
 * escapeCSVValue('Hello, World') // Returns '"Hello, World"'
 * escapeCSVValue('Say "Hello"') // Returns '"Say ""Hello"""'
 * escapeCSVValue('Normal text') // Returns 'Normal text'
 */
export function escapeCSVValue(value: string | null | undefined): string {
  if (value === null || value === undefined) {
    return '';
  }

  const stringValue = String(value);

  // Check if the value needs to be escaped
  const needsEscaping =
    stringValue.includes(',') ||
    stringValue.includes('"') ||
    stringValue.includes('\n') ||
    stringValue.includes('\r');

  if (needsEscaping) {
    // Escape double quotes by doubling them and wrap in quotes
    const escaped = stringValue.replace(/"/g, '""');
    return `"${escaped}"`;
  }

  return stringValue;
}

/**
 * Formats a date value for CSV output
 *
 * @param date - The date to format (Date object or ISO string)
 * @returns Formatted date string in ISO format (YYYY-MM-DD)
 */
function formatDateForCSV(date: Date | string): string {
  if (!date) {
    return '';
  }

  const dateObj = typeof date === 'string' ? new Date(date) : date;

  if (isNaN(dateObj.getTime())) {
    return '';
  }

  return dateObj.toISOString().split('T')[0];
}

/**
 * Formats a datetime value for CSV output (includes time)
 *
 * @param date - The date to format (Date object or ISO string)
 * @returns Formatted datetime string in ISO format
 */
function formatDateTimeForCSV(date: Date | string): string {
  if (!date) {
    return '';
  }

  const dateObj = typeof date === 'string' ? new Date(date) : date;

  if (isNaN(dateObj.getTime())) {
    return '';
  }

  return dateObj.toISOString();
}

/**
 * Converts a Decimal or number to a string representation
 *
 * @param value - The Decimal or number value
 * @returns String representation of the number
 */
function formatAmount(value: Decimal | number): string {
  if (value === null || value === undefined) {
    return '0';
  }

  // Handle Prisma Decimal type
  if (typeof value === 'object' && 'toNumber' in value) {
    return value.toNumber().toFixed(2);
  }

  return Number(value).toFixed(2);
}

/**
 * Default CSV headers for basic expense export
 */
const DEFAULT_HEADERS = ['Date', 'Amount', 'Category', 'Description', 'Notes'];

/**
 * All CSV headers including IDs and timestamps
 */
const ALL_HEADERS = [
  'ID',
  'Date',
  'Amount',
  'Category',
  'Category ID',
  'Description',
  'Notes',
  'Created At',
  'Updated At',
];

/**
 * Generates a CSV string from an array of expenses
 *
 * @param expenses - Array of expenses with their category data
 * @param options - Optional configuration for CSV generation
 * @returns CSV formatted string with headers and data rows
 *
 * @example
 * // Basic usage with default fields
 * const csv = generateExpenseCSV(expenses);
 * // Returns:
 * // Date,Amount,Category,Description,Notes
 * // 2025-01-15,25.00,Food,Lunch at cafe,
 *
 * @example
 * // Include all fields
 * const csv = generateExpenseCSV(expenses, { includeAllFields: true });
 * // Returns CSV with IDs, timestamps, etc.
 *
 * @example
 * // Handling special characters
 * const expenses = [{ description: 'Coffee, "Large"', ... }];
 * const csv = generateExpenseCSV(expenses);
 * // Returns: Date,Amount,Category,Description,Notes
 * //          2025-01-15,5.00,Food,"Coffee, ""Large""",
 */
export function generateExpenseCSV(
  expenses: ExpenseWithCategory[],
  options: CSVOptions = {}
): string {
  const { includeAllFields = false } = options;

  // Select headers based on options
  const headers = includeAllFields ? ALL_HEADERS : DEFAULT_HEADERS;

  // Create header row
  const headerRow = headers.join(',');

  // Create data rows
  const dataRows = expenses.map((expense) => {
    if (includeAllFields) {
      // All fields including IDs and timestamps
      const values = [
        escapeCSVValue(expense.id),
        escapeCSVValue(formatDateForCSV(expense.date)),
        escapeCSVValue(formatAmount(expense.amount)),
        escapeCSVValue(expense.category.name),
        escapeCSVValue(expense.categoryId),
        escapeCSVValue(expense.description),
        escapeCSVValue(expense.notes),
        escapeCSVValue(formatDateTimeForCSV(expense.createdAt)),
        escapeCSVValue(formatDateTimeForCSV(expense.updatedAt)),
      ];
      return values.join(',');
    } else {
      // Default fields only
      const values = [
        escapeCSVValue(formatDateForCSV(expense.date)),
        escapeCSVValue(formatAmount(expense.amount)),
        escapeCSVValue(expense.category.name),
        escapeCSVValue(expense.description),
        escapeCSVValue(expense.notes),
      ];
      return values.join(',');
    }
  });

  // Combine header and data rows with newlines
  return [headerRow, ...dataRows].join('\n');
}
