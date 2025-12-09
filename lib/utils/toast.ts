export type ToastType = 'success' | 'error' | 'info';

export interface ToastData {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

type ToastListener = (toasts: ToastData[]) => void;

// Global toast state management
let toasts: ToastData[] = [];
let listeners: ToastListener[] = [];

function generateId(): string {
  return `toast-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function notifyListeners(): void {
  listeners.forEach((listener) => listener([...toasts]));
}

function addToast(message: string, type: ToastType, duration: number = 4000): string {
  const id = generateId();
  const newToast: ToastData = { id, message, type, duration };
  toasts = [...toasts, newToast];
  notifyListeners();
  return id;
}

function removeToast(id: string): void {
  toasts = toasts.filter((t) => t.id !== id);
  notifyListeners();
}

function subscribe(listener: ToastListener): () => void {
  listeners.push(listener);
  listener([...toasts]);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

function clearAll(): void {
  toasts = [];
  notifyListeners();
}

export const toast = {
  success: (message: string, duration?: number): string => {
    return addToast(message, 'success', duration);
  },
  error: (message: string, duration?: number): string => {
    return addToast(message, 'error', duration);
  },
  info: (message: string, duration?: number): string => {
    return addToast(message, 'info', duration);
  },
  dismiss: (id: string): void => {
    removeToast(id);
  },
  clearAll: (): void => {
    clearAll();
  },
};

export const toastState = {
  subscribe,
  getToasts: (): ToastData[] => [...toasts],
};
