'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { adminApi, categoryApi } from '@/lib/api';
import { SummaryCards } from '@/components/reports/SummaryCards';
import { CategoryChart } from '@/components/reports/CategoryChart';
import { MonthlyChart } from '@/components/reports/MonthlyChart';
import { PaymentModeChart } from '@/components/reports/PaymentModeChart';
import { CategoryDetailTable } from '@/components/reports/CategoryDetailTable';
import { DailyTrendChart } from '@/components/reports/DailyTrendChart';
import { ItemwiseTable } from '@/components/reports/ItemwiseTable';
import { DateRangePicker } from '@/components/shared/DateRangePicker';
import { PageLoader } from '@/components/shared/LoadingSpinner';

export default function AdminReportsPage() {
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
    ['admin-reports-summary', startDate, endDate],
    () => adminApi.reportSummary(params)
  );
  const { data: byCategory } = useSWR(
    ['admin-reports-category', startDate, endDate],
    () => adminApi.reportByCategory(params)
  );
  const { data: byPaymentMode } = useSWR(
    ['admin-reports-payment', startDate, endDate],
    () => adminApi.reportByPaymentMode(params)
  );
  const { data: monthly } = useSWR(
    ['admin-reports-monthly', startDate, endDate],
    () => adminApi.reportMonthlyTrend(params)
  );
  const { data: categoryDetail } = useSWR(
    ['admin-reports-cat-detail', startDate, endDate],
    () => adminApi.reportCategoryDetail(params)
  );
  const { data: daily } = useSWR(
    ['admin-reports-daily', startDate, endDate],
    () => adminApi.reportDailyTrend(params)
  );
  const { data: itemwise } = useSWR(
    ['admin-reports-itemwise', startDate, endDate, itemCategoryId, itemPaymentMode, itemPage],
    () => adminApi.reportItemwise(itemParams)
  );
  const { data: categoriesData } = useSWR('categories', () => categoryApi.getAll());

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">All Reports</h1>
          <p className="text-muted-foreground">Organization-wide expense analytics</p>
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
        showUser
      />
    </div>
  );
}
