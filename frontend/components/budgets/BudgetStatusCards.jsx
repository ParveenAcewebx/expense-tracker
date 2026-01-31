'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/formatters';

function getStatusColor(status) {
  if (status === 'exceeded') return 'text-red-600';
  if (status === 'warning') return 'text-yellow-600';
  return 'text-green-600';
}

function getBarColor(status) {
  if (status === 'exceeded') return 'bg-red-500';
  if (status === 'warning') return 'bg-yellow-500';
  return 'bg-green-500';
}

function getStatusLabel(status) {
  if (status === 'exceeded') return 'Over Budget';
  if (status === 'warning') return 'Near Limit';
  return 'On Track';
}

export function BudgetStatusCards({ statusData }) {
  if (!statusData || statusData.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-4">
        No budgets configured. Set up budgets to track your spending.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {statusData.map((item) => (
        <Card key={item.id}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              {item.category?.name}
              {item.subcategory ? ` / ${item.subcategory.name}` : ''}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-2xl font-bold">{formatCurrency(item.spent)}</span>
              <span className="text-sm text-muted-foreground">of {formatCurrency(item.monthlyLimit)}</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2 mb-2">
              <div
                className={`h-2 rounded-full transition-all ${getBarColor(item.status)}`}
                style={{ width: `${Math.min(item.percentage, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs">
              <span className={getStatusColor(item.status)}>{getStatusLabel(item.status)}</span>
              <span className="text-muted-foreground">{item.percentage}%</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
