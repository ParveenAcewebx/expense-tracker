'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate, formatPaymentMode } from '@/lib/formatters';
import { EmptyState } from '@/components/shared/EmptyState';
import { Edit, Trash2, Receipt, ChevronLeft, ChevronRight } from 'lucide-react';

export function ExpenseTable({ expenses, pagination, onPageChange, onEdit, onDelete, showUser = false }) {
  if (expenses.length === 0) {
    return <EmptyState title="No expenses found" description="Try adjusting your filters or add a new expense." icon={Receipt} />;
  }

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Title</TableHead>
            {showUser && <TableHead>User</TableHead>}
            <TableHead>Category</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            {onEdit && <TableHead className="text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {expenses.map((expense) => (
            <TableRow key={expense.id}>
              <TableCell className="whitespace-nowrap">{formatDate(expense.date)}</TableCell>
              <TableCell className="max-w-[200px] truncate font-medium">{expense.title}</TableCell>
              {showUser && (
                <TableCell className="text-muted-foreground">{expense.user?.name || '-'}</TableCell>
              )}
              <TableCell>
                <Badge variant="secondary">{expense.category?.name || '-'}</Badge>
              </TableCell>
              <TableCell>{formatPaymentMode(expense.paymentMode)}</TableCell>
              <TableCell className="text-right font-medium">{formatCurrency(expense.cost)}</TableCell>
              {onEdit && (
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" onClick={() => onEdit(expense)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => onDelete(expense)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-2 py-4">
          <p className="text-sm text-muted-foreground">
            Showing {((pagination.page - 1) * pagination.limit) + 1}-{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
          </p>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => onPageChange(pagination.page - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange(pagination.page + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
