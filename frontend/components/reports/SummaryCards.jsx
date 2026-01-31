'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/formatters';
import { DollarSign, TrendingUp, TrendingDown, Hash } from 'lucide-react';

export function SummaryCards({ data }) {
  const cards = [
    { label: 'Total Expenses', value: formatCurrency(data?.totalExpenses || 0), icon: DollarSign },
    { label: 'Total Transactions', value: data?.totalCount || 0, icon: Hash },
    { label: 'Average', value: formatCurrency(data?.averageExpense || 0), icon: TrendingUp },
    { label: 'Highest', value: formatCurrency(data?.maxExpense || 0), icon: TrendingDown },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{card.label}</CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
