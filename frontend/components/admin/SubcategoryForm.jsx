'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { adminApi } from '@/lib/api';
import { toast } from '@/hooks/useToast';

export function SubcategoryForm({ open, onClose, onSuccess, subcategory, categoryId, categoryName }) {
  const isEditing = !!subcategory;
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setName(subcategory?.name || '');
  }, [subcategory, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEditing) {
        await adminApi.updateSubcategory(subcategory.id, { name });
        toast({ title: 'Subcategory updated' });
      } else {
        await adminApi.createSubcategory(categoryId, { name });
        toast({ title: 'Subcategory created' });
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
          <DialogTitle>{isEditing ? 'Edit Subcategory' : 'New Subcategory'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the subcategory name.'
              : `Add a subcategory under "${categoryName}".`}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sub-name">Name</Label>
            <Input
              id="sub-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Flight Tickets"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : (isEditing ? 'Update' : 'Create')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
