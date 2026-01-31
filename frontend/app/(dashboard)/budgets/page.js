'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { budgetApi } from '@/lib/api';
import { BudgetStatusCards } from '@/components/budgets/BudgetStatusCards';
import { BudgetTable } from '@/components/budgets/BudgetTable';
import { BudgetForm } from '@/components/budgets/BudgetForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { Plus } from 'lucide-react';

export default function BudgetsPage() {
  const { data: budgetsData, isLoading: loadingBudgets, mutate: mutateBudgets } = useSWR(
    'budgets-list',
    () => budgetApi.list()
  );
  const { data: statusData, isLoading: loadingStatus, mutate: mutateStatus } = useSWR(
    'budget-status-page',
    () => budgetApi.status()
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);

  const handleEdit = (budget) => {
    setEditingBudget(budget);
    setFormOpen(true);
  };

  const handleNew = () => {
    setEditingBudget(null);
    setFormOpen(true);
  };

  const handleRefresh = () => {
    mutateBudgets();
    mutateStatus();
  };

  if (loadingBudgets || loadingStatus) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Budgets</h1>
          <p className="text-muted-foreground">Set monthly spending limits per category</p>
        </div>
        <Button onClick={handleNew}>
          <Plus className="h-4 w-4 mr-2" /> Set Budget
        </Button>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">This Month</h2>
        <BudgetStatusCards statusData={statusData?.data || []} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All Budgets</CardTitle>
        </CardHeader>
        <CardContent>
          <BudgetTable
            budgets={budgetsData?.data || []}
            onEdit={handleEdit}
            onRefresh={handleRefresh}
          />
        </CardContent>
      </Card>

      <BudgetForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={handleRefresh}
        budget={editingBudget}
      />
    </div>
  );
}
