'use client';

import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/formatters';
import { budgetApi } from '@/lib/api';
import { toast } from '@/hooks/useToast';
import { Pencil, Trash2 } from 'lucide-react';

export function BudgetTable({ budgets, onEdit, onRefresh }) {
  const handleDelete = async (budget) => {
    if (!confirm('Remove this budget?')) return;
    try {
      await budgetApi.delete(budget.id);
      toast({ title: 'Budget removed' });
      onRefresh();
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Category</TableHead>
          <TableHead>Subcategory</TableHead>
          <TableHead>Monthly Limit</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {budgets.length === 0 && (
          <TableRow>
            <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
              No budgets set yet
            </TableCell>
          </TableRow>
        )}
        {budgets.map((budget) => (
          <TableRow key={budget.id}>
            <TableCell className="font-medium">{budget.category?.name || '-'}</TableCell>
            <TableCell>{budget.subcategory?.name || <span className="text-muted-foreground">All</span>}</TableCell>
            <TableCell>{formatCurrency(budget.monthlyLimit)}</TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                <Button variant="ghost" size="sm" onClick={() => onEdit(budget)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(budget)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
