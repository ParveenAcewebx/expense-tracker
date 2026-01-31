'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { reportApi, categoryApi } from '@/lib/api';
import { SummaryCards } from '@/components/reports/SummaryCards';
import { CategoryChart } from '@/components/reports/CategoryChart';
import { MonthlyChart } from '@/components/reports/MonthlyChart';
import { PaymentModeChart } from '@/components/reports/PaymentModeChart';
import { CategoryDetailTable } from '@/components/reports/CategoryDetailTable';
import { DailyTrendChart } from '@/components/reports/DailyTrendChart';
import { ItemwiseTable } from '@/components/reports/ItemwiseTable';
import { DateRangePicker } from '@/components/shared/DateRangePicker';
import { PageLoader } from '@/components/shared/LoadingSpinner';

export default function ReportsPage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [itemCategoryId, setItemCategoryId] = useState('');
  const [itemPaymentMode, setItemPaymentMode] = useState('');
  const [itemPage, setItemPage] = useState(1);

  const params = {};
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  const itemParams = { ...params, page: itemPage, limit: 25 };
  if (itemCategoryId) itemParams.categoryId = itemCategoryId;
  if (itemPaymentMode) itemParams.paymentMode = itemPaymentMode;

  const { data: summary, isLoading } = useSWR(
    ['reports-summary', startDate, endDate],
    () => reportApi.summary(params)
  );
  const { data: byCategory } = useSWR(
    ['reports-category', startDate, endDate],
    () => reportApi.byCategory(params)
  );
  const { data: byPaymentMode } = useSWR(
    ['reports-payment', startDate, endDate],
    () => reportApi.byPaymentMode(params)
  );
  const { data: monthly } = useSWR(
    ['reports-monthly', startDate, endDate],
    () => reportApi.monthlyTrend(params)
  );
  const { data: categoryDetail } = useSWR(
    ['reports-cat-detail', startDate, endDate],
    () => reportApi.categoryDetail(params)
  );
  const { data: daily } = useSWR(
    ['reports-daily', startDate, endDate],
    () => reportApi.dailyTrend(params)
  );
  const { data: itemwise } = useSWR(
    ['reports-itemwise', startDate, endDate, itemCategoryId, itemPaymentMode, itemPage],
    () => reportApi.itemwise(itemParams)
  );
  const { data: categoriesData } = useSWR('categories', () => categoryApi.getAll());

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">Analyze your spending patterns</p>
        </div>
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={(v) => { setStartDate(v); setItemPage(1); }}
          onEndDateChange={(v) => { setEndDate(v); setItemPage(1); }}
        />
      </div>

      <SummaryCards data={summary?.data} />

      <div className="grid gap-6 lg:grid-cols-2">
        <CategoryChart data={byCategory?.data || []} />
        <PaymentModeChart data={byPaymentMode?.data || []} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <MonthlyChart data={monthly?.data || []} />
        <DailyTrendChart data={daily?.data || []} />
      </div>

      <CategoryDetailTable data={categoryDetail?.data || []} />

      <ItemwiseTable
        data={itemwise?.data || []}
        pagination={itemwise?.pagination}
        categories={categoriesData?.data || []}
        categoryId={itemCategoryId}
        paymentMode={itemPaymentMode}
        onCategoryChange={(v) => { setItemCategoryId(v); setItemPage(1); }}
        onPaymentModeChange={(v) => { setItemPaymentMode(v); setItemPage(1); }}
        onPageChange={setItemPage}
      />
    </div>
  );
}
