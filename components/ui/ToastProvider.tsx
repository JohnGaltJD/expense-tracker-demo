'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
  type ReactElement,
} from 'react';
import { toast as toastHelpers, toastState, type ToastData, type ToastType } from '@/lib/utils/toast';
import Toast from './Toast';

interface ToastContextValue {
  toasts: ToastData[];
  success: (message: string, duration?: number) => string;
  error: (message: string, duration?: number) => string;
  info: (message: string, duration?: number) => string;
  dismiss: (id: string) => void;
  clearAll: () => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export interface ToastProviderProps {
  children: ReactNode;
}

export default function ToastProvider({ children }: ToastProviderProps): ReactElement {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  useEffect(() => {
    // Subscribe to global toast state
    const unsubscribe = toastState.subscribe((newToasts) => {
      setToasts(newToasts);
    });
    return unsubscribe;
  }, []);

  const handleDismiss = useCallback((id: string): void => {
    toastHelpers.dismiss(id);
  }, []);

  const contextValue: ToastContextValue = {
    toasts,
    success: toastHelpers.success,
    error: toastHelpers.error,
    info: toastHelpers.info,
    dismiss: toastHelpers.dismiss,
    clearAll: toastHelpers.clearAll,
  };

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {/* Toast Container - positioned in top-right corner */}
      <div
        className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none"
        aria-live="polite"
        aria-label="Notifications"
      >
        {toasts.map((toastData) => (
          <Toast
            key={toastData.id}
            id={toastData.id}
            message={toastData.message}
            type={toastData.type}
            duration={toastData.duration}
            onDismiss={handleDismiss}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
