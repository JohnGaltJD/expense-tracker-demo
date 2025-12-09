'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus } from 'lucide-react';
import CategoryList from '@/components/categories/CategoryList';
import CategoryForm from '@/components/categories/CategoryForm';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import type { CategoryWithExpenseCount } from '@/types/category';
import type { Category } from '@/lib/validations/category';

/**
 * Toast notification type
 */
interface Toast {
  id: string;
  type: 'success' | 'error';
  message: string;
}

/**
 * API response type for categories
 */
interface CategoriesApiResponse {
  success: boolean;
  data?: CategoryWithExpenseCount[];
  error?: {
    code: string;
    message: string;
  };
}

/**
 * API response type for single category operations
 */
interface CategoryApiResponse {
  success: boolean;
  data?: CategoryWithExpenseCount;
  error?: {
    code: string;
    message: string;
  };
}

/**
 * Toast notification component
 */
function ToastNotification({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }): JSX.Element {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div
      role="alert"
      className={`flex items-center justify-between gap-4 px-4 py-3 rounded-lg shadow-lg ${
        toast.type === 'success'
          ? 'bg-green-50 text-green-800 border border-green-200'
          : 'bg-red-50 text-red-800 border border-red-200'
      }`}
    >
      <span>{toast.message}</span>
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-gray-400 hover:text-gray-600"
        aria-label="Dismiss notification"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

/**
 * Toast container component
 */
function ToastContainer({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }): JSX.Element | null {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <ToastNotification key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

/**
 * Delete confirmation dialog component
 */
function DeleteConfirmDialog({
  category,
  isOpen,
  onConfirm,
  onCancel,
  isDeleting,
}: {
  category: CategoryWithExpenseCount | null;
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}): JSX.Element | null {
  if (!isOpen || !category) return null;

  return (
    <Modal isOpen={isOpen} onClose={onCancel} title="Delete Category" size="sm">
      <div className="space-y-4">
        <p className="text-gray-600">
          Are you sure you want to delete <strong>{category.name}</strong>? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onCancel} disabled={isDeleting}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} isLoading={isDeleting} disabled={isDeleting}>
            Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/**
 * Loading skeleton for categories
 */
function CategorySkeleton(): JSX.Element {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="animate-pulse flex items-center justify-between p-4 bg-white rounded-lg shadow-sm border border-gray-200"
        >
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-gray-200 rounded-lg" />
            <div className="space-y-2">
              <div className="h-4 w-32 bg-gray-200 rounded" />
              <div className="h-3 w-24 bg-gray-200 rounded" />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="h-8 w-16 bg-gray-200 rounded" />
            <div className="h-8 w-16 bg-gray-200 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Categories page component
 * Displays a list of categories with options to add, edit, and delete
 */
export default function CategoriesPage(): JSX.Element {
  // State for categories data
  const [categories, setCategories] = useState<CategoryWithExpenseCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State for modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryWithExpenseCount | null>(null);

  // State for delete confirmation
  const [deleteCategory, setDeleteCategory] = useState<CategoryWithExpenseCount | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // State for toast notifications
  const [toasts, setToasts] = useState<Toast[]>([]);

  /**
   * Show a toast notification
   */
  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  /**
   * Dismiss a toast notification
   */
  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  /**
   * Fetch categories from API
   */
  const fetchCategories = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/categories');
      const data: CategoriesApiResponse = await response.json();

      if (data.success && data.data) {
        setCategories(data.data);
      } else {
        setError(data.error?.message || 'Failed to fetch categories');
      }
    } catch (err) {
      setError('Failed to fetch categories. Please try again.');
      console.error('Error fetching categories:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  /**
   * Handle creating a new category
   */
  const handleCreateCategory = async (formData: Category): Promise<void> => {
    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data: CategoryApiResponse = await response.json();

      if (data.success) {
        showToast('success', 'Category created successfully');
        setIsAddModalOpen(false);
        await fetchCategories();
      } else {
        showToast('error', data.error?.message || 'Failed to create category');
      }
    } catch (err) {
      showToast('error', 'Failed to create category. Please try again.');
      console.error('Error creating category:', err);
    }
  };

  /**
   * Handle updating an existing category
   */
  const handleUpdateCategory = async (formData: Category): Promise<void> => {
    if (!editingCategory) return;

    try {
      const response = await fetch(`/api/categories/${editingCategory.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data: CategoryApiResponse = await response.json();

      if (data.success) {
        showToast('success', 'Category updated successfully');
        setIsEditModalOpen(false);
        setEditingCategory(null);
        await fetchCategories();
      } else {
        showToast('error', data.error?.message || 'Failed to update category');
      }
    } catch (err) {
      showToast('error', 'Failed to update category. Please try again.');
      console.error('Error updating category:', err);
    }
  };

  /**
   * Handle opening edit modal
   */
  const handleEdit = (category: CategoryWithExpenseCount): void => {
    setEditingCategory(category);
    setIsEditModalOpen(true);
  };

  /**
   * Handle opening delete confirmation
   */
  const handleDeleteClick = (category: CategoryWithExpenseCount): void => {
    setDeleteCategory(category);
    setIsDeleteDialogOpen(true);
  };

  /**
   * Handle confirming delete
   */
  const handleConfirmDelete = async (): Promise<void> => {
    if (!deleteCategory) return;

    try {
      setIsDeleting(true);

      const response = await fetch(`/api/categories/${deleteCategory.id}`, {
        method: 'DELETE',
      });

      if (response.status === 204) {
        showToast('success', 'Category deleted successfully');
        setIsDeleteDialogOpen(false);
        setDeleteCategory(null);
        await fetchCategories();
      } else {
        const data: CategoryApiResponse = await response.json();
        showToast('error', data.error?.message || 'Failed to delete category');
      }
    } catch (err) {
      showToast('error', 'Failed to delete category. Please try again.');
      console.error('Error deleting category:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  /**
   * Handle canceling delete
   */
  const handleCancelDelete = (): void => {
    setIsDeleteDialogOpen(false);
    setDeleteCategory(null);
  };

  /**
   * Handle closing add modal
   */
  const handleCloseAddModal = (): void => {
    setIsAddModalOpen(false);
  };

  /**
   * Handle closing edit modal
   */
  const handleCloseEditModal = (): void => {
    setIsEditModalOpen(false);
    setEditingCategory(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your expense categories
          </p>
        </div>
        <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
          <Plus size={20} className="mr-2" aria-hidden="true" />
          Add Category
        </Button>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800" role="alert">
          <p>{error}</p>
          <button
            onClick={fetchCategories}
            className="mt-2 text-sm font-medium text-red-600 hover:text-red-500"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading State */}
      {isLoading && <CategorySkeleton />}

      {/* Categories List */}
      {!isLoading && !error && (
        <CategoryList
          categories={categories}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
          onAddCategory={() => setIsAddModalOpen(true)}
        />
      )}

      {/* Add Category Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={handleCloseAddModal}
        title="Add Category"
        size="lg"
      >
        <CategoryForm
          onSubmit={handleCreateCategory}
          onCancel={handleCloseAddModal}
        />
      </Modal>

      {/* Edit Category Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        title="Edit Category"
        size="lg"
      >
        {editingCategory && (
          <CategoryForm
            initialData={{
              name: editingCategory.name,
              color: editingCategory.color,
              icon: editingCategory.icon,
              budget: editingCategory.budget ? Number(editingCategory.budget) : undefined,
            }}
            onSubmit={handleUpdateCategory}
            onCancel={handleCloseEditModal}
          />
        )}
      </Modal>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        category={deleteCategory}
        isOpen={isDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        isDeleting={isDeleting}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
