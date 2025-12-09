'use client';

import { useState, type ReactElement } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2, ChevronDown, ChevronUp, Receipt } from 'lucide-react';
import CategoryIcon from '@/components/categories/CategoryIcon';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import { formatCurrency } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/date';
import type { ExpenseWithCategory } from '@/types/expense';

/**
 * Props for the ExpenseListItem component
 */
export interface ExpenseListItemProps {
  /** The expense to display with its related category */
  expense: ExpenseWithCategory;
  /** Callback when delete is confirmed for this expense */
  onDelete: (expense: ExpenseWithCategory) => void | Promise<void>;
}

/**
 * Maximum length for notes before truncation
 */
const MAX_NOTES_LENGTH = 100;

/**
 * Truncates text to a specified length with ellipsis
 */
function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength).trim() + '...';
}

/**
 * ExpenseListItem component displays a single expense in a list.
 *
 * Features:
 * - Shows amount (formatted currency), description, category (with icon), and date
 * - Notes displayed with truncation/expansion option
 * - Edit button navigates to /expenses/[id]
 * - Delete button shows confirmation dialog before calling onDelete
 * - Mobile responsive: compact layout on small screens
 *
 * @example
 * ```tsx
 * <ExpenseListItem
 *   expense={expenseWithCategory}
 *   onDelete={async (expense) => {
 *     await deleteExpense(expense.id);
 *   }}
 * />
 * ```
 */
export default function ExpenseListItem({
  expense,
  onDelete,
}: ExpenseListItemProps): ReactElement {
  const router = useRouter();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isNotesExpanded, setIsNotesExpanded] = useState(false);

  const formattedAmount = formatCurrency(Number(expense.amount));
  const formattedDate = formatDate(expense.date);
  const hasNotes = expense.notes && expense.notes.trim().length > 0;
  const shouldTruncateNotes = hasNotes && expense.notes!.length > MAX_NOTES_LENGTH;

  const handleEdit = (): void => {
    router.push(`/expenses/${expense.id}`);
  };

  const handleDeleteClick = (): void => {
    setIsDeleteModalOpen(true);
  };

  const handleDeleteCancel = (): void => {
    setIsDeleteModalOpen(false);
  };

  const handleDeleteConfirm = async (): Promise<void> => {
    setIsDeleting(true);
    try {
      await onDelete(expense);
      setIsDeleteModalOpen(false);
    } catch {
      // Error handling is expected to be done in the onDelete callback
      // We just reset the loading state here
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleNotesExpanded = (): void => {
    setIsNotesExpanded((prev) => !prev);
  };

  return (
    <>
      <Card
        padding="none"
        shadow="sm"
        className="flex flex-col sm:flex-row sm:items-center justify-between p-4 hover:shadow-md transition-shadow"
      >
        {/* Main content row */}
        <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
          {/* Category Icon */}
          <div
            className="flex-shrink-0 flex h-12 w-12 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${expense.category.color}20` }}
          >
            <CategoryIcon
              iconName={expense.category.icon}
              color={expense.category.color}
              size={28}
            />
          </div>

          {/* Expense Info */}
          <div className="flex-1 min-w-0">
            {/* Top row: Description and Amount */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
              <div className="min-w-0">
                <h3 className="font-medium text-gray-900 truncate">
                  {expense.description}
                </h3>
                <div className="flex items-center gap-2 text-sm text-gray-500 mt-0.5">
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: `${expense.category.color}15`,
                      color: expense.category.color,
                    }}
                  >
                    <CategoryIcon
                      iconName={expense.category.icon}
                      color={expense.category.color}
                      size={12}
                    />
                    {expense.category.name}
                  </span>
                  <span className="text-gray-300 hidden sm:inline">|</span>
                  <span>{formattedDate}</span>
                </div>
              </div>

              {/* Amount - shown inline on desktop, on own row on mobile */}
              <span className="text-lg font-semibold text-gray-900 sm:text-right whitespace-nowrap">
                {formattedAmount}
              </span>
            </div>

            {/* Notes section */}
            {hasNotes && (
              <div className="mt-2">
                <div className="flex items-start gap-1">
                  <Receipt size={14} className="text-gray-400 mt-0.5 flex-shrink-0" aria-hidden="true" />
                  <div className="text-sm text-gray-600 flex-1">
                    {shouldTruncateNotes && !isNotesExpanded
                      ? truncateText(expense.notes!, MAX_NOTES_LENGTH)
                      : expense.notes}
                  </div>
                </div>
                {shouldTruncateNotes && (
                  <button
                    type="button"
                    onClick={toggleNotesExpanded}
                    className="mt-1 ml-4 inline-flex items-center gap-0.5 text-xs text-primary hover:text-primary-700 focus:outline-none focus:underline"
                    aria-expanded={isNotesExpanded}
                    aria-label={isNotesExpanded ? 'Show less notes' : 'Show more notes'}
                  >
                    {isNotesExpanded ? (
                      <>
                        <ChevronUp size={14} aria-hidden="true" />
                        Show less
                      </>
                    ) : (
                      <>
                        <ChevronDown size={14} aria-hidden="true" />
                        Show more
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-4 sm:mt-0 sm:ml-4 flex-shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleEdit}
            aria-label={`Edit expense: ${expense.description}`}
          >
            <Pencil size={16} className="mr-1" aria-hidden="true" />
            <span className="hidden sm:inline">Edit</span>
          </Button>

          <Button
            variant="danger"
            size="sm"
            onClick={handleDeleteClick}
            aria-label={`Delete expense: ${expense.description}`}
          >
            <Trash2 size={16} className="mr-1" aria-hidden="true" />
            <span className="hidden sm:inline">Delete</span>
          </Button>
        </div>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={handleDeleteCancel}
        title="Delete Expense"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to delete this expense?
          </p>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${expense.category.color}20` }}
              >
                <CategoryIcon
                  iconName={expense.category.icon}
                  color={expense.category.color}
                  size={20}
                />
              </div>
              <div>
                <p className="font-medium text-gray-900">{expense.description}</p>
                <p className="text-sm text-gray-500">
                  {formattedAmount} - {formattedDate}
                </p>
              </div>
            </div>
          </div>
          <p className="text-sm text-gray-500">
            This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              onClick={handleDeleteCancel}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteConfirm}
              isLoading={isDeleting}
            >
              Delete Expense
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
