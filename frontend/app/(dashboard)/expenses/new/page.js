'use client';

import { useRouter } from 'next/navigation';
import { ExpenseForm } from '@/components/expenses/ExpenseForm';

export default function NewExpensePage() {
  const router = useRouter();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New Expense</h1>
        <p className="text-muted-foreground">Record a new expense</p>
      </div>
      <ExpenseForm
        onSuccess={() => router.push('/expenses')}
        onCancel={() => router.back()}
      />
    </div>
  );
}
