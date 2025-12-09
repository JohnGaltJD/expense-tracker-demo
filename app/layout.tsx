import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/layout/Header';
import ToastProvider from '@/components/ui/ToastProvider';
import ErrorBoundary from '@/components/ErrorBoundary';

export const metadata: Metadata = {
  title: 'Expense Tracker',
  description: 'Track your personal expenses',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.ReactElement {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">
        <ToastProvider>
          <ErrorBoundary>
            <Header />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {children}
            </main>
          </ErrorBoundary>
        </ToastProvider>
      </body>
    </html>
  );
}
