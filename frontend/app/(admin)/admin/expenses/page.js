'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { adminApi, categoryApi } from '@/lib/api';
import { ExpenseTable } from '@/components/expenses/ExpenseTable';
import { ExpenseFilters } from '@/components/expenses/ExpenseFilters';
import { Card, CardContent } from '@/components/ui/card';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { useDebounce } from '@/hooks/useDebounce';

export default function AdminExpensesPage() {
  const [filters, setFilters] = useState({ page: 1, limit: 10, sortBy: 'date', sortOrder: 'DESC' });
  const debouncedSearch = useDebounce(filters.search, 300);
  const queryParams = { ...filters, search: debouncedSearch };

  const { data, isLoading } = useSWR(
    ['admin-expenses', JSON.stringify(queryParams)],
    () => adminApi.listExpenses(queryParams)
  );
  const { data: categoriesData } = useSWR('categories', () => categoryApi.getAll());

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">All Expenses</h1>
        <p className="text-muted-foreground">View expenses from all users</p>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <ExpenseFilters
            filters={filters}
            onChange={setFilters}
            categories={categoriesData?.data || []}
          />
          <ExpenseTable
            expenses={data?.data || []}
            pagination={data?.pagination || { total: 0, page: 1, limit: 10, totalPages: 0 }}
            onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
            showUser
          />
        </CardContent>
      </Card>
    </div>
  );
}
