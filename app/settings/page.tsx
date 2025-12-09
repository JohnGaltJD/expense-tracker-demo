'use client';

import { useState, useCallback, useMemo } from 'react';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import DatePicker from '@/components/ui/DatePicker';
import { toast } from '@/lib/utils/toast';

/**
 * Settings page with CSV export functionality
 *
 * Applying [nextjs-001]: Using 'use client' directive for client component with useState/useCallback hooks
 * Applying [typescript-001]: Using ASCII quotes only, avoiding smart quotes
 */

/**
 * Error response structure from API
 */
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: { field?: string };
  };
}

/**
 * Settings page component
 *
 * Features:
 * - CSV export with date range filtering
 * - Include all fields checkbox option
 * - Loading state during export
 * - Error handling for failed exports or limit exceeded
 */
export default function SettingsPage(): React.JSX.Element {
  // Default date range: current month
  const defaultStartDate = useMemo(() => startOfMonth(new Date()), []);
  const defaultEndDate = useMemo(() => endOfMonth(new Date()), []);

  // State for date range
  const [startDate, setStartDate] = useState<Date>(defaultStartDate);
  const [endDate, setEndDate] = useState<Date>(defaultEndDate);

  // State for include all fields checkbox
  const [includeAllFields, setIncludeAllFields] = useState<boolean>(false);

  // State for loading and error
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Handle start date change
   */
  const handleStartDateChange = useCallback((date: Date): void => {
    setStartDate(date);
    setError(null);
  }, []);

  /**
   * Handle end date change
   */
  const handleEndDateChange = useCallback((date: Date): void => {
    setEndDate(date);
    setError(null);
  }, []);

  /**
   * Handle include all fields checkbox change
   */
  const handleIncludeAllFieldsChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>): void => {
      setIncludeAllFields(e.target.checked);
    },
    []
  );

  /**
   * Validate date range
   */
  const validateDateRange = useCallback((): boolean => {
    if (startDate > endDate) {
      setError('Start date cannot be after end date.');
      return false;
    }
    return true;
  }, [startDate, endDate]);

  /**
   * Handle CSV export
   * Triggers GET /api/exports/csv with query parameters
   * Downloads the CSV file on success
   */
  const handleExport = useCallback(async (): Promise<void> => {
    // Validate date range before export
    if (!validateDateRange()) {
      return;
    }

    setIsExporting(true);
    setError(null);

    try {
      // Build query parameters
      const params = new URLSearchParams({
        startDate: format(startDate, 'yyyy-MM-dd'),
        endDate: format(endDate, 'yyyy-MM-dd'),
        includeAllFields: includeAllFields.toString(),
      });

      // Make API request
      const response = await fetch(`/api/exports/csv?${params.toString()}`);

      // Check if the response is an error (JSON response)
      const contentType = response.headers.get('Content-Type');

      if (!response.ok || (contentType && contentType.includes('application/json'))) {
        // Parse error response
        const errorData: ErrorResponse = await response.json();
        throw new Error(errorData.error?.message || 'Failed to export expenses');
      }

      // Get the blob from the response
      const blob = await response.blob();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      // Get filename from Content-Disposition header or use default
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `expenses-${format(new Date(), 'yyyy-MM-dd')}.csv`;

      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename=([^;]+)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].trim();
        }
      }

      link.download = filename;
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Export completed successfully');
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'An unexpected error occurred while exporting';
      setError(errorMessage);
      toast.error(errorMessage);
      // Keep console.error for debugging purposes
      console.error('Error exporting CSV:', err);
    } finally {
      setIsExporting(false);
    }
  }, [startDate, endDate, includeAllFields, validateDateRange]);

  return (
    <main className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your preferences and export data
          </p>
        </div>
      </div>

      {/* Settings Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-2xl">
          {/* Export Section */}
          <Card padding="lg" shadow="md" rounded="lg">
            <div className="space-y-6">
              {/* Section Header */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Export Data</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Export your expenses to a CSV file for use in spreadsheets or other applications.
                </p>
              </div>

              {/* Date Range Section */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-700">Date Range</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <DatePicker
                    label="Start Date"
                    value={startDate}
                    onChange={handleStartDateChange}
                    max={endDate}
                    fullWidth
                    name="startDate"
                  />
                  <DatePicker
                    label="End Date"
                    value={endDate}
                    onChange={handleEndDateChange}
                    min={startDate}
                    fullWidth
                    name="endDate"
                  />
                </div>
              </div>

              {/* Options Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-gray-700">Options</h3>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeAllFields}
                    onChange={handleIncludeAllFieldsChange}
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700">
                    Include all fields (IDs and timestamps)
                  </span>
                </label>
              </div>

              {/* Error Message */}
              {error && (
                <div
                  className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800"
                  role="alert"
                >
                  <div className="flex items-start space-x-3">
                    <svg
                      className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                    <p className="text-sm">{error}</p>
                  </div>
                </div>
              )}

              {/* Export Button */}
              <div className="pt-4 border-t border-gray-100">
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleExport}
                  isLoading={isExporting}
                  disabled={isExporting}
                >
                  {isExporting ? 'Exporting...' : 'Export to CSV'}
                </Button>
                <p className="mt-2 text-xs text-gray-500">
                  Maximum 1,000 expenses per export. Narrow your date range if you exceed the limit.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </main>
  );
}
