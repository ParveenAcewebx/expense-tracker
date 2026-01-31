'use client';

import useSWR from 'swr';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { budgetApi } from '@/lib/api';
import { formatCurrency } from '@/lib/formatters';
import { AlertTriangle } from 'lucide-react';

export function BudgetOverview() {
  const { data } = useSWR('budget-status', () => budgetApi.status());
  const statusData = data?.data || [];

  const atRisk = statusData.filter((b) => b.status === 'warning' || b.status === 'exceeded');

  if (atRisk.length === 0) return null;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-yellow-500" />
          Budget Alerts
        </CardTitle>
        <Link href="/budgets">
          <Button variant="ghost" size="sm">View All</Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {atRisk.map((item) => (
            <div key={item.id} className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">
                  {item.category?.name}
                  {item.subcategory ? ` / ${item.subcategory.name}` : ''}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(item.spent)} of {formatCurrency(item.monthlyLimit)}
                </p>
              </div>
              <Badge
                variant={item.status === 'exceeded' ? 'destructive' : 'secondary'}
                className="ml-2"
              >
                {item.percentage}%
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
