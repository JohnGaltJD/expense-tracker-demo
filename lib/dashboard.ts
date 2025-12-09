/**
 * Dashboard Data Fetching Utilities
 *
 * Server-side data fetching functions optimized for the dashboard.
 * Uses Prisma aggregations and parallel queries for performance.
 *
 * Optimization strategies applied:
 * - Parallel database queries with Promise.all
 * - Prisma aggregations instead of fetching all records
 * - Limited result sets (5 recent expenses)
 * - Chart data aggregation when > 100 categories
 */

import { startOfMonth, endOfMonth, format } from 'date-fns';
import { prisma } from '@/lib/db';

/**
 * Maximum number of categories to display in chart
 * Categories beyond this limit are aggregated into "Other"
 */
const MAX_CHART_CATEGORIES = 100;

/**
 * Number of recent expenses to display on dashboard
 */
const RECENT_EXPENSES_LIMIT = 5;

/**
 * Summary data for the current month
 */
export interface DashboardSummaryData {
  totalSpent: number;
  expenseCount: number;
  averageExpense: number;
  month: string;
}

/**
 * Category spending data for pie chart
 */
export interface DashboardCategoryData {
  categoryName: string;
  color: string;
  totalSpent: number;
  percentage: number;
}

/**
 * Category with budget for budget tracking
 */
export interface CategoryWithBudget {
  id: string;
  name: string;
  color: string;
  icon: string;
  budget: number | null;
  createdAt: string;
  expenseCount: number;
}

/**
 * Budget display data for dashboard
 */
export interface BudgetDisplayData {
  categoryId: string;
  categoryName: string;
  color: string;
  spent: number;
  budget: number;
}

/**
 * Recent expense with category data
 */
export interface DashboardExpense {
  id: string;
  amount: number;
  description: string;
  categoryId: string;
  date: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  category: {
    id: string;
    name: string;
    color: string;
    icon: string;
    budget: number | null;
    createdAt: string;
  };
}

/**
 * Complete dashboard data structure
 */
export interface DashboardData {
  summary: DashboardSummaryData;
  categorySpending: DashboardCategoryData[];
  recentExpenses: DashboardExpense[];
  budgetData: BudgetDisplayData[];
  totalBudget: number | null;
  error: string | null;
}

/**
 * Fetches all dashboard data in parallel using optimized Prisma queries.
 *
 * Performance optimizations:
 * - Uses Promise.all for parallel database queries
 * - Uses Prisma aggregate() and groupBy() instead of fetching all records
 * - Limits recent expenses to 5
 * - Aggregates chart data if more than 100 categories
 *
 * @returns Complete dashboard data including summary, categories, expenses, and budgets
 */
export async function fetchDashboardData(): Promise<DashboardData> {
  try {
    const now = new Date();
    const currentMonth = format(now, 'yyyy-MM');
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    // Execute all queries in parallel for optimal performance
    const [
      summaryResult,
      expenseCount,
      groupedExpenses,
      categories,
      budget,
      recentExpenses,
    ] = await Promise.all([
      // Summary: Total spent this month (using aggregate)
      prisma.expense.aggregate({
        where: {
          date: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
        _sum: {
          amount: true,
        },
      }),

      // Count of expenses this month
      prisma.expense.count({
        where: {
          date: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
      }),

      // Category spending breakdown (using groupBy)
      prisma.expense.groupBy({
        by: ['categoryId'],
        where: {
          date: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
        _sum: {
          amount: true,
        },
        _count: {
          _all: true,
        },
      }),

      // All categories with expense counts
      prisma.category.findMany({
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: { expenses: true },
          },
        },
      }),

      // Monthly budget
      prisma.budget.findFirst({
        where: { month: currentMonth },
      }),

      // Recent expenses (limited to 5 with single query)
      prisma.expense.findMany({
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        take: RECENT_EXPENSES_LIMIT,
        include: {
          category: true,
        },
      }),
    ]);

    // Calculate summary data
    const totalSpent = summaryResult._sum.amount
      ? Number(summaryResult._sum.amount)
      : 0;
    const averageExpense = expenseCount > 0 ? totalSpent / expenseCount : 0;

    // Build category lookup map
    const categoryMap = new Map(
      categories.map((cat) => [
        cat.id,
        {
          name: cat.name,
          color: cat.color,
          icon: cat.icon,
          budget: cat.budget ? Number(cat.budget) : null,
        },
      ])
    );

    // Calculate total spending for percentage calculation
    const totalSpending = groupedExpenses.reduce(
      (sum, group) => sum + (group._sum.amount ? Number(group._sum.amount) : 0),
      0
    );

    // Build category spending data with aggregation for large datasets
    let categorySpending: DashboardCategoryData[] = groupedExpenses.map(
      (group) => {
        const category = categoryMap.get(group.categoryId);
        const spent = group._sum.amount ? Number(group._sum.amount) : 0;
        const percentage =
          totalSpending > 0 ? (spent / totalSpending) * 100 : 0;

        return {
          categoryName: category?.name || 'Unknown',
          color: category?.color || '#808080',
          totalSpent: spent,
          percentage: Math.round(percentage * 100) / 100,
        };
      }
    );

    // Sort by totalSpent descending
    categorySpending.sort((a, b) => b.totalSpent - a.totalSpent);

    // Aggregate small categories into "Other" if more than MAX_CHART_CATEGORIES
    if (categorySpending.length > MAX_CHART_CATEGORIES) {
      const topCategories = categorySpending.slice(0, MAX_CHART_CATEGORIES - 1);
      const otherCategories = categorySpending.slice(MAX_CHART_CATEGORIES - 1);

      const otherTotal = otherCategories.reduce(
        (sum, cat) => sum + cat.totalSpent,
        0
      );
      const otherPercentage = otherCategories.reduce(
        (sum, cat) => sum + cat.percentage,
        0
      );

      categorySpending = [
        ...topCategories,
        {
          categoryName: 'Other',
          color: '#9CA3AF', // gray-400
          totalSpent: otherTotal,
          percentage: Math.round(otherPercentage * 100) / 100,
        },
      ];
    }

    // Build spending map for budget calculations
    const spendingMap = new Map<string, number>(
      groupedExpenses.map((group) => [
        group.categoryId,
        group._sum.amount ? Number(group._sum.amount) : 0,
      ])
    );

    // Build budget display data
    const budgetData: BudgetDisplayData[] = categories
      .filter((cat) => cat.budget !== null && cat.budget !== undefined)
      .map((cat) => ({
        categoryId: cat.id,
        categoryName: cat.name,
        color: cat.color,
        spent: spendingMap.get(cat.id) || 0,
        budget: Number(cat.budget),
      }))
      .sort((a, b) => {
        // Sort by percentage used (descending)
        const aPercentage = a.budget > 0 ? (a.spent / a.budget) * 100 : 0;
        const bPercentage = b.budget > 0 ? (b.spent / b.budget) * 100 : 0;
        return bPercentage - aPercentage;
      });

    // Transform recent expenses
    const formattedExpenses: DashboardExpense[] = recentExpenses.map(
      (expense) => ({
        id: expense.id,
        amount: Number(expense.amount),
        description: expense.description,
        categoryId: expense.categoryId,
        date: expense.date.toISOString(),
        notes: expense.notes,
        createdAt: expense.createdAt.toISOString(),
        updatedAt: expense.updatedAt.toISOString(),
        category: {
          id: expense.category.id,
          name: expense.category.name,
          color: expense.category.color,
          icon: expense.category.icon,
          budget: expense.category.budget
            ? Number(expense.category.budget)
            : null,
          createdAt: expense.category.createdAt.toISOString(),
        },
      })
    );

    return {
      summary: {
        totalSpent,
        expenseCount,
        averageExpense,
        month: currentMonth,
      },
      categorySpending,
      recentExpenses: formattedExpenses,
      budgetData,
      totalBudget: budget ? Number(budget.totalBudget) : null,
      error: null,
    };
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return {
      summary: {
        totalSpent: 0,
        expenseCount: 0,
        averageExpense: 0,
        month: format(new Date(), 'yyyy-MM'),
      },
      categorySpending: [],
      recentExpenses: [],
      budgetData: [],
      totalBudget: null,
      error:
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred',
    };
  }
}
