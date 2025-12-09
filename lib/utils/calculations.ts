/**
 * Budget calculation utilities
 *
 * Provides functions for calculating budget status, percentages,
 * and warning thresholds for expense tracking.
 */

/**
 * Budget status types
 */
export type BudgetStatusType = 'ok' | 'warning' | 'over';

/**
 * Result of a budget status calculation
 */
export interface BudgetStatus {
  /** Percentage of budget spent (0-100+) */
  percentage: number;
  /** Status category: 'ok', 'warning', or 'over' */
  status: BudgetStatusType;
  /** True when percentage >= 80 and < 100 */
  isWarning: boolean;
  /** True when percentage >= 100 */
  isOverBudget: boolean;
}

/**
 * Calculates the budget status based on spent amount and budget limit
 *
 * @param spent - The amount spent (must be a number)
 * @param budget - The budget limit (must be a positive number)
 * @returns Budget status object with percentage, status, isWarning, and isOverBudget
 *
 * @example
 * calculateBudgetStatus(500, 1000) // Returns { percentage: 50, status: 'ok', isWarning: false, isOverBudget: false }
 * calculateBudgetStatus(850, 1000) // Returns { percentage: 85, status: 'warning', isWarning: true, isOverBudget: false }
 * calculateBudgetStatus(1200, 1000) // Returns { percentage: 120, status: 'over', isWarning: false, isOverBudget: true }
 *
 * @example
 * // Edge cases
 * calculateBudgetStatus(0, 0) // Returns { percentage: 0, status: 'ok', isWarning: false, isOverBudget: false }
 * calculateBudgetStatus(null, 1000) // Returns { percentage: 0, status: 'ok', isWarning: false, isOverBudget: false }
 * calculateBudgetStatus(500, null) // Returns { percentage: 0, status: 'ok', isWarning: false, isOverBudget: false }
 */
export function calculateBudgetStatus(
  spent: number | null | undefined,
  budget: number | null | undefined
): BudgetStatus {
  // Handle null/undefined values
  const normalizedSpent = normalizeNumber(spent);
  const normalizedBudget = normalizeNumber(budget);

  // Handle edge case: budget is 0 or invalid
  // If there's no budget, we can't calculate a meaningful percentage
  if (normalizedBudget <= 0) {
    // If spent is 0 too, everything is ok
    // If spent > 0 but no budget, treat as over budget
    const isOver = normalizedSpent > 0;
    return {
      percentage: isOver ? 100 : 0,
      status: isOver ? 'over' : 'ok',
      isWarning: false,
      isOverBudget: isOver,
    };
  }

  // Calculate percentage
  const percentage = (normalizedSpent / normalizedBudget) * 100;

  // Determine status
  const isOverBudget = percentage >= 100;
  const isWarning = percentage >= 80 && percentage < 100;

  let status: BudgetStatusType = 'ok';
  if (isOverBudget) {
    status = 'over';
  } else if (isWarning) {
    status = 'warning';
  }

  return {
    percentage: Math.round(percentage * 100) / 100, // Round to 2 decimal places
    status,
    isWarning,
    isOverBudget,
  };
}

/**
 * Normalizes a numeric value, handling null, undefined, NaN, and Infinity
 *
 * @param value - The value to normalize
 * @returns A valid number, defaulting to 0 for invalid inputs
 *
 * @internal
 */
function normalizeNumber(value: number | null | undefined): number {
  // Handle null or undefined
  if (value === null || value === undefined) {
    return 0;
  }

  // Handle NaN or Infinity
  if (!Number.isFinite(value)) {
    return 0;
  }

  // Handle negative values - treat as 0 for spent, but allow for budget check
  return Math.max(0, value);
}

/**
 * Calculates the remaining budget amount
 *
 * @param spent - The amount spent
 * @param budget - The budget limit
 * @returns The remaining amount (can be negative if over budget)
 *
 * @example
 * calculateRemainingBudget(300, 1000) // Returns 700
 * calculateRemainingBudget(1200, 1000) // Returns -200
 */
export function calculateRemainingBudget(
  spent: number | null | undefined,
  budget: number | null | undefined
): number {
  const normalizedSpent = normalizeNumber(spent);
  const normalizedBudget = normalizeNumber(budget);

  return normalizedBudget - normalizedSpent;
}

/**
 * Calculates the daily spending rate to stay within budget
 *
 * @param remaining - The remaining budget amount
 * @param daysLeft - The number of days left in the budget period
 * @returns The maximum daily spending amount, or 0 if invalid
 *
 * @example
 * calculateDailyRate(300, 10) // Returns 30
 * calculateDailyRate(0, 10) // Returns 0
 * calculateDailyRate(300, 0) // Returns 0
 */
export function calculateDailyRate(
  remaining: number | null | undefined,
  daysLeft: number | null | undefined
): number {
  const normalizedRemaining = remaining ?? 0;
  const normalizedDays = normalizeNumber(daysLeft);

  // Can't divide by zero days
  if (normalizedDays <= 0) {
    return 0;
  }

  // If remaining is negative, return 0 (already over budget)
  if (normalizedRemaining <= 0) {
    return 0;
  }

  return Math.round((normalizedRemaining / normalizedDays) * 100) / 100;
}
