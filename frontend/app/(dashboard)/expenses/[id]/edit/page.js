'use client';

import { useParams, useRouter } from 'next/navigation';
import { useExpense } from '@/hooks/useExpenses';
import { ExpenseForm } from '@/components/expenses/ExpenseForm';
import { PageLoader } from '@/components/shared/LoadingSpinner';

export default function EditExpensePage() {
  const { id } = useParams();
  const router = useRouter();
  const { expense, isLoading } = useExpense(id);

  if (isLoading) return <PageLoader />;
  if (!expense) return <p className="text-center py-8 text-muted-foreground">Expense not found</p>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Expense</h1>
        <p className="text-muted-foreground">Update expense details</p>
      </div>
      <ExpenseForm
        expense={expense}
        onSuccess={() => router.push('/expenses')}
        onCancel={() => router.back()}
      />
    </div>
  );
}
