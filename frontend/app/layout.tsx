import './globals.css';
import type { ReactNode } from 'react';
import { AuthProvider } from '../components/AuthContext';
import { ToastProvider } from '../components/ToastContext';

export const metadata = {
  title: 'Tasks | Task Manager',
  description: 'Personal task manager with auth',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <AuthProvider>
            <div className="page-root">{children}</div>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}

