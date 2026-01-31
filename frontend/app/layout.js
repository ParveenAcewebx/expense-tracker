import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Toaster } from '@/components/shared/Toaster';

export const metadata = {
  title: 'Expense Tracker',
  description: 'Track and manage your expenses',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
