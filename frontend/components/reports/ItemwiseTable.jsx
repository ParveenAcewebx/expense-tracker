'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency, formatDate, formatPaymentMode, getPaymentModeOptions } from '@/lib/formatters';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function ItemwiseTable({
  data = [],
  pagination = { total: 0, page: 1, limit: 50, totalPages: 0 },
  categories = [],
  categoryId,
  paymentMode,
  onCategoryChange,
  onPaymentModeChange,
  onPageChange,
  showUser = false,
}) {
  const paymentModes = getPaymentModeOptions();

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <CardTitle className="text-base">Item-wise Details</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Select value={categoryId || 'all'} onValueChange={(v) => onCategoryChange(v === 'all' ? '' : v)}>
              <SelectTrigger className="w-[160px] h-8 text-xs">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={paymentMode || 'all'} onValueChange={(v) => onPaymentModeChange(v === 'all' ? '' : v)}>
              <SelectTrigger className="w-[150px] h-8 text-xs">
                <SelectValue placeholder="All Modes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Modes</SelectItem>
                {paymentModes.map((m) => (
                  <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No expenses for this period</p>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]">#</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Title</TableHead>
                  {showUser && <TableHead>User</TableHead>}
                  <TableHead>Category</TableHead>
                  <TableHead>Subcategory</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((item, idx) => (
                  <TableRow key={item.id}>
                    <TableCell className="text-muted-foreground text-xs">
                      {(pagination.page - 1) * pagination.limit + idx + 1}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm">{formatDate(item.date)}</TableCell>
                    <TableCell className="font-medium text-sm max-w-[200px] truncate">{item.title}</TableCell>
                    {showUser && (
                      <TableCell className="text-sm text-muted-foreground">{item.user?.name || '-'}</TableCell>
                    )}
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">{item.category?.name || '-'}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{item.subcategory?.name || '-'}</TableCell>
                    <TableCell className="text-sm">{formatPaymentMode(item.paymentMode)}</TableCell>
                    <TableCell className="text-right font-medium text-sm">{formatCurrency(item.cost)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Running total */}
            <div className="flex justify-end px-2 pt-3 border-t mt-1">
              <span className="text-sm font-semibold">
                Page Total: {formatCurrency(data.reduce((s, i) => s + parseFloat(i.cost), 0))}
              </span>
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-2 pt-3">
                <p className="text-xs text-muted-foreground">
                  {((pagination.page - 1) * pagination.limit) + 1}-{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} items
                </p>
                <div className="flex gap-1">
                  <Button variant="outline" size="sm" disabled={pagination.page <= 1} onClick={() => onPageChange(pagination.page - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="flex items-center px-2 text-xs text-muted-foreground">
                    {pagination.page} / {pagination.totalPages}
                  </span>
                  <Button variant="outline" size="sm" disabled={pagination.page >= pagination.totalPages} onClick={() => onPageChange(pagination.page + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
