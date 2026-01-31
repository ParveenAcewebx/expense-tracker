'use client';

import { useState } from 'react';
import useSWR from 'swr';
import Link from 'next/link';
import { reportApi, expenseApi } from '@/lib/api';
import { SummaryCards } from '@/components/reports/SummaryCards';
import { MonthlyChart } from '@/components/reports/MonthlyChart';
import { BudgetOverview } from '@/components/budgets/BudgetOverview';
import { ExpenseForm } from '@/components/expenses/ExpenseForm';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetBody } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate, formatPaymentMode } from '@/lib/formatters';
import { Badge } from '@/components/ui/badge';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { Plus } from 'lucide-react';

export default function DashboardPage() {
  // Current month range
  const now = new Date();
  const startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  const endDate = now.toISOString().split('T')[0];

  const { data: summary, isLoading: loadingSummary, mutate: mutateSummary } = useSWR(
    ['dashboard-summary', startDate, endDate],
    () => reportApi.summary({ startDate, endDate })
  );

  const { data: monthly, mutate: mutateMonthly } = useSWR(
    'dashboard-monthly',
    () => reportApi.monthlyTrend({})
  );

  const { data: recent, mutate: mutateRecent } = useSWR(
    'dashboard-recent',
    () => expenseApi.list({ limit: 5, sortBy: 'date', sortOrder: 'DESC' })
  );

  const [sheetOpen, setSheetOpen] = useState(false);

  const handleFormSuccess = () => {
    setSheetOpen(false);
    mutateSummary();
    mutateMonthly();
    mutateRecent();
  };

  if (loadingSummary) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your expenses this month</p>
        </div>
        <Button onClick={() => setSheetOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Add Expense
        </Button>
      </div>

      <SummaryCards data={summary?.data} />

      <BudgetOverview />

      <div className="grid gap-6 lg:grid-cols-2">
        <MonthlyChart data={monthly?.data || []} />

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Expenses</CardTitle>
            <Link href="/expenses">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recent?.data?.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No expenses yet</p>
            ) : (
              <div className="space-y-3">
                {(recent?.data || []).map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{expense.title}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{formatDate(expense.date)}</span>
                        <Badge variant="secondary" className="text-xs">{expense.category?.name}</Badge>
                      </div>
                    </div>
                    <p className="text-sm font-medium ml-4">{formatCurrency(expense.cost)}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Sheet open={sheetOpen} onOpenChange={(open) => { if (!open) setSheetOpen(false); }}>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>New Expense</SheetTitle>
            <SheetDescription>Fill in the details to record a new expense.</SheetDescription>
          </SheetHeader>
          <SheetBody>
            <ExpenseForm
              key="dashboard-new"
              expense={null}
              onSuccess={handleFormSuccess}
              onCancel={() => setSheetOpen(false)}
            />
          </SheetBody>
        </SheetContent>
      </Sheet>
    </div>
  );
}
