'use client';

import { useState, useEffect, useRef } from 'react';
import useSWR from 'swr';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { categoryApi, expenseApi, budgetApi } from '@/lib/api';
import { getPaymentModeOptions, formatCurrency } from '@/lib/formatters';
import { toast } from '@/hooks/useToast';
import { AlertTriangle } from 'lucide-react';

export function ExpenseForm({ expense, onSuccess, onCancel }) {
  const isEditing = !!expense;
  const paymentModes = getPaymentModeOptions();

  const { data: categoriesData } = useSWR('categories-all', () => categoryApi.getAllWithSubs());
  const categories = categoriesData?.data || [];

  const [form, setForm] = useState({
    date: expense?.date || new Date().toISOString().split('T')[0],
    title: expense?.title || '',
    categoryId: expense?.categoryId ? String(expense.categoryId) : '',
    subcategoryId: expense?.subcategoryId ? String(expense.subcategoryId) : '',
    paymentMode: expense?.paymentMode || '',
    cost: expense?.cost || '',
    description: expense?.description || '',
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [budgetWarnings, setBudgetWarnings] = useState([]);
  const debounceRef = useRef(null);

  // Reset form when expense prop changes
  useEffect(() => {
    setForm({
      date: expense?.date || new Date().toISOString().split('T')[0],
      title: expense?.title || '',
      categoryId: expense?.categoryId ? String(expense.categoryId) : '',
      subcategoryId: expense?.subcategoryId ? String(expense.subcategoryId) : '',
      paymentMode: expense?.paymentMode || '',
      cost: expense?.cost || '',
      description: expense?.description || '',
    });
    setFile(null);
    setBudgetWarnings([]);
  }, [expense?.id]);

  const selectedCategory = categories.find((c) => String(c.id) === form.categoryId);
  const subcategories = selectedCategory?.subcategories || [];

  useEffect(() => {
    if (form.categoryId && expense?.categoryId !== parseInt(form.categoryId)) {
      setForm((prev) => ({ ...prev, subcategoryId: '' }));
    }
  }, [form.categoryId]);

  // Budget check with debounce
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!form.categoryId || !form.cost || parseFloat(form.cost) <= 0) {
      setBudgetWarnings([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      try {
        const params = {
          categoryId: form.categoryId,
          cost: form.cost,
        };
        if (form.subcategoryId) params.subcategoryId = form.subcategoryId;
        if (isEditing && expense?.id) params.excludeExpenseId = String(expense.id);

        const result = await budgetApi.check(params);
        setBudgetWarnings(result.data || []);
      } catch {
        // Silently ignore budget check errors
      }
    }, 500);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [form.categoryId, form.subcategoryId, form.cost, expense?.id, isEditing]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('date', form.date);
      formData.append('title', form.title);
      formData.append('categoryId', form.categoryId);
      if (form.subcategoryId) formData.append('subcategoryId', form.subcategoryId);
      formData.append('paymentMode', form.paymentMode);
      formData.append('cost', form.cost);
      if (form.description) formData.append('description', form.description);
      if (file) formData.append('invoice', file);

      if (isEditing) {
        await expenseApi.update(expense.id, formData);
        toast({ title: 'Expense updated' });
      } else {
        await expenseApi.create(formData);
        toast({ title: 'Expense created' });
      }
      onSuccess?.();
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="ef-date">Date</Label>
        <Input
          id="ef-date"
          type="date"
          value={form.date}
          onChange={(e) => handleChange('date', e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="ef-title">Title</Label>
        <Input
          id="ef-title"
          value={form.title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="e.g., Lunch at cafe"
          required
        />
      </div>

      <div className="grid gap-4 grid-cols-2">
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={form.categoryId} onValueChange={(v) => handleChange('categoryId', v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={String(cat.id)}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Subcategory</Label>
          <Select
            value={form.subcategoryId}
            onValueChange={(v) => handleChange('subcategoryId', v)}
            disabled={subcategories.length === 0}
          >
            <SelectTrigger>
              <SelectValue placeholder={subcategories.length ? 'Select' : 'Pick category'} />
            </SelectTrigger>
            <SelectContent>
              {subcategories.map((sub) => (
                <SelectItem key={sub.id} value={String(sub.id)}>
                  {sub.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2">
        <div className="space-y-2">
          <Label>Payment Mode</Label>
          <Select value={form.paymentMode} onValueChange={(v) => handleChange('paymentMode', v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {paymentModes.map((mode) => (
                <SelectItem key={mode.value} value={mode.value}>
                  {mode.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="ef-cost">Amount</Label>
          <Input
            id="ef-cost"
            type="number"
            step="0.01"
            min="0.01"
            value={form.cost}
            onChange={(e) => handleChange('cost', e.target.value)}
            placeholder="0.00"
            required
          />
        </div>
      </div>

      {budgetWarnings.length > 0 && (
        <div className="rounded-md border border-yellow-300 bg-yellow-50 p-3 dark:bg-yellow-950/20 dark:border-yellow-800">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 shrink-0" />
            <div className="space-y-1 text-sm text-yellow-800 dark:text-yellow-200">
              {budgetWarnings.map((w, i) => (
                <p key={i}>
                  {w.type === 'subcategory'
                    ? `${w.categoryName} / ${w.subcategoryName}`
                    : w.categoryName}
                  {' '}budget will be exceeded by {formatCurrency(w.overBy)} (limit: {formatCurrency(w.limit)}, current: {formatCurrency(w.currentSpent)})
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="ef-description">Description (Optional)</Label>
        <Textarea
          id="ef-description"
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Add any notes..."
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="ef-invoice">Invoice Image (Optional)</Label>
        <Input
          id="ef-invoice"
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
        {expense?.invoiceImagePath && !file && (
          <p className="text-xs text-muted-foreground">Current: {expense.invoiceImagePath.split('/').pop()}</p>
        )}
      </div>

      <div className="flex gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? 'Saving...' : (isEditing ? 'Update Expense' : 'Add Expense')}
        </Button>
      </div>
    </form>
  );
}
