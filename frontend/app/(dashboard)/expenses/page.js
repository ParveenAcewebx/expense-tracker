'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { useExpenses } from '@/hooks/useExpenses';
import { useDebounce } from '@/hooks/useDebounce';
import { categoryApi, expenseApi } from '@/lib/api';
import { ExpenseTable } from '@/components/expenses/ExpenseTable';
import { ExpenseFilters } from '@/components/expenses/ExpenseFilters';
import { ExpenseForm } from '@/components/expenses/ExpenseForm';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetBody } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { toast } from '@/hooks/useToast';
import { Plus } from 'lucide-react';

export default function ExpensesPage() {
  const [filters, setFilters] = useState({ page: 1, limit: 10, sortBy: 'date', sortOrder: 'DESC' });
  const debouncedSearch = useDebounce(filters.search, 300);
  const queryParams = { ...filters, search: debouncedSearch };

  const { expenses, pagination, isLoading, mutate } = useExpenses(queryParams);
  const { data: categoriesData } = useSWR('categories', () => categoryApi.getAll());

  // Sheet state: null = closed, {} = new, {expense} = edit
  const [sheetState, setSheetState] = useState({ open: false, expense: null });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, expense: null });
  const [deleting, setDeleting] = useState(false);

  const openNew = () => setSheetState({ open: true, expense: null });
  const openEdit = (expense) => setSheetState({ open: true, expense });
  const closeSheet = () => setSheetState({ open: false, expense: null });

  const handleFormSuccess = () => {
    closeSheet();
    mutate();
  };

  const handleDelete = async () => {
    if (!deleteDialog.expense) return;
    setDeleting(true);
    try {
      await expenseApi.delete(deleteDialog.expense.id);
      toast({ title: 'Expense deleted' });
      mutate();
      setDeleteDialog({ open: false, expense: null });
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setDeleting(false);
    }
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Expenses</h1>
          <p className="text-muted-foreground">Manage your expense records</p>
        </div>
        <Button onClick={openNew}>
          <Plus className="h-4 w-4 mr-2" /> Add Expense
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <ExpenseFilters
            filters={filters}
            onChange={setFilters}
            categories={categoriesData?.data || []}
          />
          <ExpenseTable
            expenses={expenses}
            pagination={pagination}
            onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
            onEdit={openEdit}
            onDelete={(expense) => setDeleteDialog({ open: true, expense })}
          />
        </CardContent>
      </Card>

      {/* Slide-over panel for Add/Edit */}
      <Sheet open={sheetState.open} onOpenChange={(open) => { if (!open) closeSheet(); }}>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>{sheetState.expense ? 'Edit Expense' : 'New Expense'}</SheetTitle>
            <SheetDescription>
              {sheetState.expense ? 'Update the expense details below.' : 'Fill in the details to record a new expense.'}
            </SheetDescription>
          </SheetHeader>
          <SheetBody>
            <ExpenseForm
              key={sheetState.expense?.id || 'new'}
              expense={sheetState.expense}
              onSuccess={handleFormSuccess}
              onCancel={closeSheet}
            />
          </SheetBody>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, expense: null })}
        onConfirm={handleDelete}
        title="Delete Expense"
        description={`Are you sure you want to delete "${deleteDialog.expense?.title}"? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
}
