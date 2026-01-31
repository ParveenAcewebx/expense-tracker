'use client';

import { useState, Fragment } from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { adminApi } from '@/lib/api';
import { toast } from '@/hooks/useToast';
import { ChevronDown, ChevronRight, Pencil, ToggleLeft, ToggleRight, Plus, ArrowUp, ArrowDown } from 'lucide-react';

export function CategoryList({ categories, onEdit, onEditSub, onAddSub, onRefresh }) {
  const [expanded, setExpanded] = useState({});

  const toggleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleCategory = async (cat) => {
    try {
      await adminApi.toggleCategoryActive(cat.id);
      toast({ title: `Category ${cat.isActive ? 'deactivated' : 'activated'}` });
      onRefresh();
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const handleToggleSub = async (sub) => {
    try {
      await adminApi.toggleSubcategoryActive(sub.id);
      toast({ title: `Subcategory ${sub.isActive ? 'deactivated' : 'activated'}` });
      onRefresh();
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const handleMoveUp = async (index) => {
    if (index === 0) return;
    const ids = categories.map((c) => c.id);
    [ids[index - 1], ids[index]] = [ids[index], ids[index - 1]];
    try {
      await adminApi.reorderCategories(ids);
      onRefresh();
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const handleMoveDown = async (index) => {
    if (index === categories.length - 1) return;
    const ids = categories.map((c) => c.id);
    [ids[index], ids[index + 1]] = [ids[index + 1], ids[index]];
    try {
      await adminApi.reorderCategories(ids);
      onRefresh();
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-8"></TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Slug</TableHead>
          <TableHead>Order</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {categories.length === 0 && (
          <TableRow>
            <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
              No categories found
            </TableCell>
          </TableRow>
        )}
        {categories.map((cat, index) => (
          <Fragment key={cat.id}>
            <TableRow>
              <TableCell>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={() => toggleExpand(cat.id)}
                >
                  {expanded[cat.id] ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </Button>
              </TableCell>
              <TableCell className="font-medium">{cat.name}</TableCell>
              <TableCell className="text-muted-foreground">{cat.slug}</TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <span className="text-sm">{cat.sortOrder}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                  >
                    <ArrowUp className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => handleMoveDown(index)}
                    disabled={index === categories.length - 1}
                  >
                    <ArrowDown className="h-3 w-3" />
                  </Button>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={cat.isActive ? 'default' : 'secondary'}>
                  {cat.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="sm" onClick={() => onAddSub(cat)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => onEdit(cat)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleToggleCategory(cat)}>
                    {cat.isActive ? (
                      <ToggleRight className="h-4 w-4" />
                    ) : (
                      <ToggleLeft className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            {expanded[cat.id] && (cat.subcategories || []).map((sub) => (
              <TableRow key={`sub-${sub.id}`} className="bg-muted/30">
                <TableCell></TableCell>
                <TableCell className="pl-8">{sub.name}</TableCell>
                <TableCell className="text-muted-foreground">{sub.slug}</TableCell>
                <TableCell></TableCell>
                <TableCell>
                  <Badge variant={sub.isActive ? 'default' : 'secondary'}>
                    {sub.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" onClick={() => onEditSub(sub)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleToggleSub(sub)}>
                      {sub.isActive ? (
                        <ToggleRight className="h-4 w-4" />
                      ) : (
                        <ToggleLeft className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {expanded[cat.id] && (!cat.subcategories || cat.subcategories.length === 0) && (
              <TableRow key={`empty-${cat.id}`} className="bg-muted/30">
                <TableCell></TableCell>
                <TableCell colSpan={5} className="text-sm text-muted-foreground pl-8">
                  No subcategories
                </TableCell>
              </TableRow>
            )}
          </Fragment>
        ))}
      </TableBody>
    </Table>
  );
}
