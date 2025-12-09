'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { categorySchema, type Category } from '@/lib/validations/category';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import CategoryIcon from '@/components/categories/CategoryIcon';

/**
 * List of available icons from Lucide for the icon picker
 */
const AVAILABLE_ICONS = [
  'ShoppingCart',
  'Home',
  'Car',
  'Utensils',
  'Heart',
  'Briefcase',
  'Plane',
  'Gift',
  'Music',
  'Film',
  'Book',
  'Dumbbell',
  'Coffee',
  'Wallet',
  'CreditCard',
  'DollarSign',
  'TrendingUp',
  'Zap',
  'Wifi',
  'Phone',
  'Monitor',
  'Gamepad2',
  'ShoppingBag',
  'Shirt',
  'Scissors',
  'Pill',
  'Stethoscope',
  'GraduationCap',
  'Baby',
  'Dog',
  'Cat',
  'Leaf',
  'Sun',
  'Moon',
  'Star',
  'Sparkles',
] as const;

/**
 * Predefined color options for the color picker
 */
const PRESET_COLORS = [
  '#EF4444', // Red
  '#F97316', // Orange
  '#F59E0B', // Amber
  '#EAB308', // Yellow
  '#84CC16', // Lime
  '#22C55E', // Green
  '#10B981', // Emerald
  '#14B8A6', // Teal
  '#06B6D4', // Cyan
  '#0EA5E9', // Sky
  '#3B82F6', // Blue
  '#6366F1', // Indigo
  '#8B5CF6', // Violet
  '#A855F7', // Purple
  '#D946EF', // Fuchsia
  '#EC4899', // Pink
  '#F43F5E', // Rose
  '#64748B', // Slate
] as const;

export interface CategoryFormProps {
  /** Initial data for editing an existing category */
  initialData?: Partial<Category>;
  /** Callback when form is submitted successfully */
  onSubmit: (data: Category) => Promise<void> | void;
  /** Callback when form is cancelled */
  onCancel: () => void;
}

/**
 * CategoryForm component for creating and editing categories.
 * Uses React Hook Form with Zod validation.
 *
 * @example
 * // Create new category
 * <CategoryForm
 *   onSubmit={(data) => createCategory(data)}
 *   onCancel={() => setShowForm(false)}
 * />
 *
 * @example
 * // Edit existing category
 * <CategoryForm
 *   initialData={existingCategory}
 *   onSubmit={(data) => updateCategory(data)}
 *   onCancel={() => setShowForm(false)}
 * />
 */
export default function CategoryForm({
  initialData,
  onSubmit,
  onCancel,
}: CategoryFormProps): JSX.Element {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Category>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: initialData?.name || '',
      color: initialData?.color || '#3B82F6',
      icon: initialData?.icon || 'ShoppingCart',
      budget: initialData?.budget,
    },
  });

  // Watch icon and color for live preview
  const watchedIcon = watch('icon');
  const watchedColor = watch('color');

  const handleFormSubmit = async (data: Category): Promise<void> => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Category Preview */}
      <div className="flex items-center justify-center p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-3">
          <div
            className="p-3 rounded-full"
            style={{ backgroundColor: `${watchedColor}20` }}
          >
            <CategoryIcon
              iconName={watchedIcon}
              color={watchedColor}
              size={32}
            />
          </div>
          <span className="text-lg font-medium text-gray-700">
            {watch('name') || 'Category Preview'}
          </span>
        </div>
      </div>

      {/* Name Field */}
      <div>
        <Input
          {...register('name')}
          label="Category Name"
          type="text"
          placeholder="e.g., Groceries, Entertainment, Bills"
          error={errors.name?.message}
          fullWidth
          maxLength={50}
        />
      </div>

      {/* Color Field */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Color
        </label>
        <Controller
          name="color"
          control={control}
          render={({ field }) => (
            <div className="space-y-3">
              {/* Color Presets */}
              <div className="flex flex-wrap gap-2">
                {PRESET_COLORS.map((presetColor) => (
                  <button
                    key={presetColor}
                    type="button"
                    onClick={() => field.onChange(presetColor)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                      field.value === presetColor
                        ? 'border-gray-900 scale-110'
                        : 'border-transparent'
                    }`}
                    style={{ backgroundColor: presetColor }}
                    aria-label={`Select color ${presetColor}`}
                    aria-pressed={field.value === presetColor}
                  />
                ))}
              </div>
              {/* Custom Color Input */}
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                  className="w-10 h-10 rounded cursor-pointer border border-gray-300"
                  aria-label="Custom color picker"
                />
                <Input
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                  placeholder="#3B82F6"
                  className="font-mono"
                  maxLength={7}
                />
              </div>
            </div>
          )}
        />
        {errors.color && (
          <p className="mt-1 text-sm text-danger" role="alert">
            {errors.color.message}
          </p>
        )}
      </div>

      {/* Icon Field */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Icon
        </label>
        <Controller
          name="icon"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
              {AVAILABLE_ICONS.map((iconName) => (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => field.onChange(iconName)}
                  className={`p-2 rounded-lg border-2 transition-all hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primary-500 ${
                    field.value === iconName
                      ? 'border-primary bg-primary-50'
                      : 'border-gray-200'
                  }`}
                  aria-label={`Select ${iconName} icon`}
                  aria-pressed={field.value === iconName}
                >
                  <CategoryIcon
                    iconName={iconName}
                    color={field.value === iconName ? watchedColor : '#6B7280'}
                    size={24}
                  />
                </button>
              ))}
            </div>
          )}
        />
        {errors.icon && (
          <p className="mt-1 text-sm text-danger" role="alert">
            {errors.icon.message}
          </p>
        )}
      </div>

      {/* Budget Field */}
      <div>
        <Controller
          name="budget"
          control={control}
          render={({ field }) => (
            <Input
              label="Monthly Budget (Optional)"
              type="number"
              placeholder="e.g., 500"
              value={field.value ?? ''}
              onChange={(e) => {
                const value = e.target.value;
                field.onChange(value === '' ? undefined : parseFloat(value));
              }}
              error={errors.budget?.message}
              fullWidth
              min={0}
              step="0.01"
              helperText="Set a monthly spending limit for this category"
            />
          )}
        />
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
          {initialData ? 'Update Category' : 'Create Category'}
        </Button>
      </div>
    </form>
  );
}
