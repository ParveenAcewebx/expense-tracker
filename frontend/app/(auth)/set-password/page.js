import { Suspense } from 'react';
import { SetPasswordForm } from '@/components/auth/SetPasswordForm';
import { PageLoader } from '@/components/shared/LoadingSpinner';

export const metadata = { title: 'Set Password - Expense Tracker' };

export default function SetPasswordPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <SetPasswordForm />
    </Suspense>
  );
}
