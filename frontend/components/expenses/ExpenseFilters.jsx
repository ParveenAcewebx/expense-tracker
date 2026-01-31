'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { DateRangePicker } from '@/components/shared/DateRangePicker';
import { getPaymentModeOptions } from '@/lib/formatters';

export function ExpenseFilters({ filters, onChange, categories = [] }) {
  const paymentModes = getPaymentModeOptions();

  const updateFilter = (key, value) => {
    onChange({ ...filters, [key]: value, page: 1 });
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
      <div className="flex-1 min-w-[200px]">
        <Input
          placeholder="Search expenses..."
          value={filters.search || ''}
          onChange={(e) => updateFilter('search', e.target.value)}
        />
      </div>

      <DateRangePicker
        startDate={filters.startDate}
        endDate={filters.endDate}
        onStartDateChange={(v) => updateFilter('startDate', v)}
        onEndDateChange={(v) => updateFilter('endDate', v)}
      />

      <Select value={filters.categoryId || 'all'} onValueChange={(v) => updateFilter('categoryId', v === 'all' ? '' : v)}>
        <SelectTrigger className="w-full sm:w-[180px]">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Categories</SelectItem>
          {categories.map((cat) => (
            <SelectItem key={cat.id} value={String(cat.id)}>
              {cat.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.paymentMode || 'all'} onValueChange={(v) => updateFilter('paymentMode', v === 'all' ? '' : v)}>
        <SelectTrigger className="w-full sm:w-[160px]">
          <SelectValue placeholder="Payment Mode" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Modes</SelectItem>
          {paymentModes.map((mode) => (
            <SelectItem key={mode.value} value={mode.value}>
              {mode.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
