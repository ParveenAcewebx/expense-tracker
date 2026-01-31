import { Suspense } from 'react';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';
import { PageLoader } from '@/components/shared/LoadingSpinner';

export const metadata = { title: 'Reset Password - Expense Tracker' };

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
