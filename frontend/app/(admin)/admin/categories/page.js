'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { adminApi } from '@/lib/api';
import { CategoryList } from '@/components/admin/CategoryList';
import { CategoryForm } from '@/components/admin/CategoryForm';
import { SubcategoryForm } from '@/components/admin/SubcategoryForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { Plus } from 'lucide-react';

export default function CategoriesPage() {
  const { data, isLoading, mutate } = useSWR('admin-categories', () => adminApi.listCategories());
  const categories = data?.data || [];

  const [catFormOpen, setCatFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [subFormOpen, setSubFormOpen] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState(null);
  const [parentCategory, setParentCategory] = useState(null);

  const handleEditCategory = (cat) => {
    setEditingCategory(cat);
    setCatFormOpen(true);
  };

  const handleNewCategory = () => {
    setEditingCategory(null);
    setCatFormOpen(true);
  };

  const handleAddSub = (cat) => {
    setParentCategory(cat);
    setEditingSubcategory(null);
    setSubFormOpen(true);
  };

  const handleEditSub = (sub) => {
    setEditingSubcategory(sub);
    setParentCategory(null);
    setSubFormOpen(true);
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Categories</h1>
          <p className="text-muted-foreground">Manage expense categories and subcategories</p>
        </div>
        <Button onClick={handleNewCategory}>
          <Plus className="h-4 w-4 mr-2" /> Add Category
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <CategoryList
            categories={categories}
            onEdit={handleEditCategory}
            onEditSub={handleEditSub}
            onAddSub={handleAddSub}
            onRefresh={mutate}
          />
        </CardContent>
      </Card>

      <CategoryForm
        open={catFormOpen}
        onClose={() => setCatFormOpen(false)}
        onSuccess={() => mutate()}
        category={editingCategory}
      />

      <SubcategoryForm
        open={subFormOpen}
        onClose={() => setSubFormOpen(false)}
        onSuccess={() => mutate()}
        subcategory={editingSubcategory}
        categoryId={parentCategory?.id}
        categoryName={parentCategory?.name}
      />
    </div>
  );
}
