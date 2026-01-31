'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function DateRangePicker({ startDate, endDate, onStartDateChange, onEndDateChange }) {
  return (
    <div className="flex flex-col sm:flex-row gap-2">
      <div className="grid gap-1.5">
        <Label htmlFor="startDate" className="text-xs">From</Label>
        <Input
          id="startDate"
          type="date"
          value={startDate || ''}
          onChange={(e) => onStartDateChange(e.target.value)}
          className="w-full sm:w-auto"
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="endDate" className="text-xs">To</Label>
        <Input
          id="endDate"
          type="date"
          value={endDate || ''}
          onChange={(e) => onEndDateChange(e.target.value)}
          className="w-full sm:w-auto"
        />
      </div>
    </div>
  );
}
