'use client';

import { type ReactElement } from 'react';
import { Pencil, Trash2, FolderOpen } from 'lucide-react';
import CategoryIcon from '@/components/categories/CategoryIcon';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import type { CategoryWithExpenseCount } from '@/types/category';

/**
 * Props for the CategoryList component
 */
export interface CategoryListProps {
  /** Array of categories to display with expense counts */
  categories: CategoryWithExpenseCount[];
  /** Callback when edit button is clicked for a category */
  onEdit: (category: CategoryWithExpenseCount) => void;
  /** Callback when delete button is clicked for a category */
  onDelete: (category: CategoryWithExpenseCount) => void;
  /** Optional callback when add category button is clicked in empty state */
  onAddCategory?: () => void;
}

/**
 * Formats a budget number as a currency string
 */
function formatBudget(budget: number | null): string | null {
  if (budget === null) return null;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(budget);
}

/**
 * Props for the EmptyState component
 */
interface EmptyStateProps {
  /** Optional callback when the CTA button is clicked */
  onAddCategory?: () => void;
}

/**
 * Empty state component displayed when no categories exist
 */
function EmptyState({ onAddCategory }: EmptyStateProps): ReactElement {
  return (
    <Card padding="lg" className="text-center">
      <div className="flex flex-col items-center gap-4 py-8">
        <div className="rounded-full bg-gray-100 p-4">
          <FolderOpen size={48} className="text-gray-400" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-lg font-medium text-gray-900">No categories yet</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by creating your first category to organize your expenses.
          </p>
        </div>
        {onAddCategory && (
          <Button variant="primary" onClick={onAddCategory}>
            Add Your First Category
          </Button>
        )}
      </div>
    </Card>
  );
}

/**
 * Individual category item component
 */
interface CategoryItemProps {
  category: CategoryWithExpenseCount;
  onEdit: (category: CategoryWithExpenseCount) => void;
  onDelete: (category: CategoryWithExpenseCount) => void;
}

function CategoryItem({ category, onEdit, onDelete }: CategoryItemProps): ReactElement {
  const expenseCount = category._count.expenses;
  const hasExpenses = expenseCount > 0;
  const formattedBudget = formatBudget(category.budget ? Number(category.budget) : null);

  return (
    <Card
      padding="none"
      shadow="sm"
      className="flex items-center justify-between p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-center gap-4">
        {/* Category Icon */}
        <div
          className="flex h-12 w-12 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${category.color}20` }}
        >
          <CategoryIcon iconName={category.icon} color={category.color} size={28} />
        </div>

        {/* Category Info */}
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">{category.name}</span>
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <span>
              {expenseCount} {expenseCount === 1 ? 'expense' : 'expenses'}
            </span>
            {formattedBudget && (
              <>
                <span className="text-gray-300">|</span>
                <span>Budget: {formattedBudget}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onEdit(category)}
          aria-label={`Edit ${category.name} category`}
        >
          <Pencil size={16} className="mr-1" aria-hidden="true" />
          Edit
        </Button>

        {hasExpenses ? (
          <div className="relative group">
            <Button
              variant="danger"
              size="sm"
              disabled
              aria-label={`Cannot delete ${category.name} - has expenses`}
              aria-describedby={`delete-tooltip-${category.id}`}
            >
              <Trash2 size={16} className="mr-1" aria-hidden="true" />
              Delete
            </Button>
            {/* Tooltip explaining why delete is disabled */}
            <div
              id={`delete-tooltip-${category.id}`}
              role="tooltip"
              className="absolute bottom-full right-0 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity z-10"
            >
              Cannot delete: {expenseCount} {expenseCount === 1 ? 'expense' : 'expenses'} linked
              <div className="absolute top-full right-4 border-4 border-transparent border-t-gray-900" />
            </div>
          </div>
        ) : (
          <Button
            variant="danger"
            size="sm"
            onClick={() => onDelete(category)}
            aria-label={`Delete ${category.name} category`}
          >
            <Trash2 size={16} className="mr-1" aria-hidden="true" />
            Delete
          </Button>
        )}
      </div>
    </Card>
  );
}

/**
 * CategoryList component displays a list of categories with edit and delete actions.
 *
 * Features:
 * - Shows category icon, name, expense count, and budget (if set)
 * - Edit and Delete buttons for each category
 * - Delete button is disabled with tooltip when category has expenses
 * - Empty state when no categories exist
 *
 * @example
 * ```tsx
 * <CategoryList
 *   categories={categories}
 *   onEdit={(category) => console.log('Edit', category)}
 *   onDelete={(category) => console.log('Delete', category)}
 * />
 * ```
 */
export default function CategoryList({
  categories,
  onEdit,
  onDelete,
  onAddCategory,
}: CategoryListProps): ReactElement {
  // Show empty state when no categories
  if (categories.length === 0) {
    return <EmptyState onAddCategory={onAddCategory} />;
  }

  return (
    <div className="grid gap-4" role="list" aria-label="Categories list">
      {categories.map((category) => (
        <div key={category.id} role="listitem">
          <CategoryItem
            category={category}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      ))}
    </div>
  );
}
