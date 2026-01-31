'use client';

import useSWR from 'swr';
import { expenseApi } from '@/lib/api';

export function useExpenses(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );

  const key = Object.keys(cleanParams).length > 0
    ? ['expenses', JSON.stringify(cleanParams)]
    : ['expenses'];

  const { data, error, isLoading, mutate } = useSWR(
    key,
    () => expenseApi.list(cleanParams)
  );

  return {
    expenses: data?.data || [],
    pagination: data?.pagination || { total: 0, page: 1, limit: 10, totalPages: 0 },
    isLoading,
    isError: error,
    mutate,
  };
}

export function useExpense(id) {
  const { data, error, isLoading } = useSWR(
    id ? ['expense', id] : null,
    () => expenseApi.get(id)
  );

  return {
    expense: data?.data || null,
    isLoading,
    isError: error,
  };
}
