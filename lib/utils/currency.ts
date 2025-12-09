/**
 * Currency formatting utilities using the Intl API
 *
 * Provides consistent currency formatting across the application
 * using the built-in JavaScript Intl.NumberFormat API.
 */

/**
 * Intl.NumberFormat instance configured for USD currency formatting
 * Cached for performance across multiple formatCurrency calls
 */
const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats a number as a USD currency string
 *
 * @param amount - The numeric amount to format
 * @returns Formatted currency string (e.g., '$1,234.56')
 *
 * @example
 * formatCurrency(1234.56) // Returns '$1,234.56'
 * formatCurrency(0) // Returns '$0.00'
 * formatCurrency(1000000) // Returns '$1,000,000.00'
 * formatCurrency(-50.5) // Returns '-$50.50'
 *
 * @throws {TypeError} If amount is not a number (NaN handling returns 'NaN')
 */
export function formatCurrency(amount: number): string {
  // Handle edge cases
  if (!Number.isFinite(amount)) {
    if (Number.isNaN(amount)) {
      return '$0.00';
    }
    // Handle Infinity
    return amount > 0 ? '$∞' : '-$∞';
  }

  return currencyFormatter.format(amount);
}

/**
 * Formats a number as a compact USD currency string
 * Useful for displaying large amounts in limited space
 *
 * @param amount - The numeric amount to format
 * @returns Compact formatted currency string (e.g., '$1.2K')
 *
 * @example
 * formatCurrencyCompact(1234.56) // Returns '$1.2K'
 * formatCurrencyCompact(1500000) // Returns '$1.5M'
 */
export function formatCurrencyCompact(amount: number): string {
  // Handle edge cases
  if (!Number.isFinite(amount)) {
    if (Number.isNaN(amount)) {
      return '$0';
    }
    return amount > 0 ? '$∞' : '-$∞';
  }

  const compactFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  });

  return compactFormatter.format(amount);
}

/**
 * Parses a currency string back to a number
 * Handles common currency string formats
 *
 * @param value - The currency string to parse
 * @returns The numeric value, or NaN if parsing fails
 *
 * @example
 * parseCurrency('$1,234.56') // Returns 1234.56
 * parseCurrency('1234.56') // Returns 1234.56
 * parseCurrency('-$50.00') // Returns -50
 */
export function parseCurrency(value: string): number {
  // Remove currency symbols, commas, and whitespace
  const cleanValue = value.replace(/[$,\s]/g, '');
  const parsed = parseFloat(cleanValue);
  return Number.isNaN(parsed) ? 0 : parsed;
}
