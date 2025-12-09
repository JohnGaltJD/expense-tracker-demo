'use client';

import { useState, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { expenseSchema, type Expense } from '@/lib/validations/expense';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import DatePicker from '@/components/ui/DatePicker';
import CategorySelector from '@/components/categories/CategorySelector';
import type { CategoryOption } from '@/types/category';
import type { ExpenseFormData } from '@/types/expense';

/**
 * Props for the ExpenseForm component
 */
export interface ExpenseFormProps {
  /** Initial data for editing an existing expense */
  initialData?: Partial<ExpenseFormData>;
  /** Callback when form is submitted successfully */
  onSubmit: (data: ExpenseFormData) => Promise<void> | void;
  /** Callback when form is cancelled */
  onCancel: () => void;
  /** Array of available categories */
  categories: CategoryOption[];
}

/**
 * Formats a number to 2 decimal places for currency display
 */
function formatAmount(value: string | number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '';
  return num.toFixed(2);
}

/**
 * ExpenseForm component for creating and editing expenses.
 * Uses React Hook Form with Zod validation.
 *
 * @example
 * // Create new expense
 * <ExpenseForm
 *   onSubmit={(data) => createExpense(data)}
 *   onCancel={() => setShowForm(false)}
 *   categories={categories}
 * />
 *
 * @example
 * // Edit existing expense
 * <ExpenseForm
 *   initialData={existingExpense}
 *   onSubmit={(data) => updateExpense(data)}
 *   onCancel={() => setShowForm(false)}
 *   categories={categories}
 * />
 */
export default function ExpenseForm({
  initialData,
  onSubmit,
  onCancel,
  categories,
}: ExpenseFormProps): React.JSX.Element {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Parse initial date - handle both Date and string formats
  const getInitialDate = (): Date => {
    if (!initialData?.date) return new Date();
    if (initialData.date instanceof Date) return initialData.date;
    return new Date(initialData.date);
  };

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<Expense>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      amount: initialData?.amount ?? undefined,
      description: initialData?.description ?? '',
      categoryId: initialData?.categoryId ?? '',
      date: getInitialDate(),
      notes: initialData?.notes ?? undefined,
    },
  });

  /**
   * Handles amount input blur - formats to 2 decimal places
   */
  const handleAmountBlur = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      const value = event.target.value;
      if (value) {
        const formatted = formatAmount(value);
        if (formatted) {
          setValue('amount', parseFloat(formatted), { shouldValidate: true });
          event.target.value = formatted;
        }
      }
    },
    [setValue]
  );

  /**
   * Handles form submission with loading state
   */
  const handleFormSubmit = async (data: Expense): Promise<void> => {
    setIsSubmitting(true);
    try {
      // Convert Expense type to ExpenseFormData
      const formData: ExpenseFormData = {
        amount: data.amount,
        description: data.description,
        categoryId: data.categoryId,
        date: data.date,
        notes: data.notes,
      };
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Amount Field */}
      <div>
        <Controller
          name="amount"
          control={control}
          render={({ field }) => (
            <Input
              label="Amount"
              type="number"
              placeholder="0.00"
              value={field.value ?? ''}
              onChange={(e) => {
                const value = e.target.value;
                field.onChange(value === '' ? undefined : parseFloat(value));
              }}
              onBlur={(e) => {
                field.onBlur();
                handleAmountBlur(e);
              }}
              error={errors.amount?.message}
              fullWidth
              min={0}
              step="0.01"
              required
              leftIcon={<span className="text-gray-500">$</span>}
            />
          )}
        />
      </div>

      {/* Description Field */}
      <div>
        <Input
          {...register('description')}
          label="Description"
          type="text"
          placeholder="e.g., Grocery shopping, Electric bill"
          error={errors.description?.message}
          fullWidth
          maxLength={200}
          required
        />
      </div>

      {/* Category Field */}
      <div>
        <Controller
          name="categoryId"
          control={control}
          render={({ field }) => (
            <CategorySelector
              value={field.value}
              onChange={field.onChange}
              categories={categories}
              label="Category"
              error={errors.categoryId?.message}
              required
              fullWidth
              placeholder="Select a category"
            />
          )}
        />
      </div>

      {/* Date Field */}
      <div>
        <Controller
          name="date"
          control={control}
          render={({ field }) => (
            <DatePicker
              value={field.value}
              onChange={field.onChange}
              label="Date"
              error={errors.date?.message}
              required
              fullWidth
            />
          )}
        />
      </div>

      {/* Notes Field (Optional) */}
      <div>
        <label
          htmlFor="notes"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Notes (Optional)
        </label>
        <textarea
          id="notes"
          {...register('notes')}
          placeholder="Add any additional notes..."
          rows={3}
          maxLength={500}
          className={`block w-full rounded-md border shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 px-3 py-2 ${
            errors.notes
              ? 'border-danger text-danger-900 placeholder-danger-300 focus:border-danger focus:ring-danger-500'
              : 'border-gray-300 text-gray-900 placeholder-gray-400 focus:border-primary focus:ring-primary-500'
          }`}
          aria-invalid={errors.notes ? 'true' : 'false'}
          aria-describedby={errors.notes ? 'notes-error' : undefined}
        />
        {errors.notes && (
          <p id="notes-error" className="mt-1 text-sm text-danger" role="alert">
            {errors.notes.message}
          </p>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
          disabled={isSubmitting}
        >
          {initialData ? 'Update Expense' : 'Create Expense'}
        </Button>
      </div>
    </form>
  );
}

ExpenseForm.displayName = 'ExpenseForm';
