'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { categoryApi, budgetApi } from '@/lib/api';
import { toast } from '@/hooks/useToast';

export function BudgetForm({ open, onClose, onSuccess, budget }) {
  const isEditing = !!budget;

  const { data: categoriesData } = useSWR(
    open ? 'categories-all' : null,
    () => categoryApi.getAllWithSubs()
  );
  const categories = categoriesData?.data || [];

  const [form, setForm] = useState({
    categoryId: '',
    subcategoryId: '',
    monthlyLimit: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (budget) {
      setForm({
        categoryId: String(budget.categoryId),
        subcategoryId: budget.subcategoryId ? String(budget.subcategoryId) : '',
        monthlyLimit: budget.monthlyLimit,
      });
    } else {
      setForm({ categoryId: '', subcategoryId: '', monthlyLimit: '' });
    }
  }, [budget, open]);

  const selectedCategory = categories.find((c) => String(c.id) === form.categoryId);
  const subcategories = selectedCategory?.subcategories || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEditing) {
        await budgetApi.update(budget.id, { monthlyLimit: parseFloat(form.monthlyLimit) });
        toast({ title: 'Budget updated' });
      } else {
        await budgetApi.upsert({
          categoryId: parseInt(form.categoryId),
          subcategoryId: form.subcategoryId ? parseInt(form.subcategoryId) : null,
          monthlyLimit: parseFloat(form.monthlyLimit),
        });
        toast({ title: 'Budget saved' });
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Budget' : 'Set Budget'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the monthly spending limit.'
              : 'Set a monthly spending limit for a category.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isEditing && (
            <>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(v) => setForm((p) => ({ ...p, categoryId: v, subcategoryId: '' }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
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
                <Label>Subcategory (Optional)</Label>
                <Select
                  value={form.subcategoryId}
                  onValueChange={(v) => setForm((p) => ({ ...p, subcategoryId: v }))}
                  disabled={subcategories.length === 0}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={subcategories.length ? 'Select (optional)' : 'Pick category first'} />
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
            </>
          )}
          <div className="space-y-2">
            <Label htmlFor="budget-limit">Monthly Limit</Label>
            <Input
              id="budget-limit"
              type="number"
              step="0.01"
              min="0.01"
              value={form.monthlyLimit}
              onChange={(e) => setForm((p) => ({ ...p, monthlyLimit: e.target.value }))}
              placeholder="e.g., 10000"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : (isEditing ? 'Update' : 'Save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
