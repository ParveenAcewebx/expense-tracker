'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/formatters';
import { ChevronDown, ChevronRight } from 'lucide-react';

export function CategoryDetailTable({ data = [] }) {
  const [expanded, setExpanded] = useState({});

  const toggle = (catId) => {
    setExpanded((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const grandTotal = data.reduce((sum, cat) => sum + cat.total, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Category-wise Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No data for this period</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40px]"></TableHead>
                <TableHead>Category / Subcategory</TableHead>
                <TableHead className="text-right">Items</TableHead>
                <TableHead className="text-right">Avg</TableHead>
                <TableHead className="text-right">Min</TableHead>
                <TableHead className="text-right">Max</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right w-[80px]">% Share</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((cat) => {
                const isOpen = expanded[cat.categoryId];
                const pct = grandTotal > 0 ? ((cat.total / grandTotal) * 100).toFixed(1) : 0;
                return (
                  <React.Fragment key={`cat-${cat.categoryId}`}>
                    <TableRow
                      className="cursor-pointer font-medium hover:bg-muted/70"
                      onClick={() => toggle(cat.categoryId)}
                    >
                      <TableCell>
                        {isOpen
                          ? <ChevronDown className="h-4 w-4 text-muted-foreground" />
                          : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{cat.categoryName}</Badge>
                      </TableCell>
                      <TableCell className="text-right">{cat.count}</TableCell>
                      <TableCell className="text-right">{formatCurrency(cat.total / cat.count)}</TableCell>
                      <TableCell className="text-right">-</TableCell>
                      <TableCell className="text-right">-</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(cat.total)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-12 h-2 rounded-full bg-muted overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-xs text-muted-foreground w-10 text-right">{pct}%</span>
                        </div>
                      </TableCell>
                    </TableRow>
                    {isOpen && cat.subcategories.map((sub) => (
                      <TableRow key={`sub-${cat.categoryId}-${sub.subcategoryId}`} className="bg-muted/30">
                        <TableCell></TableCell>
                        <TableCell className="pl-10 text-sm text-muted-foreground">{sub.subcategoryName}</TableCell>
                        <TableCell className="text-right text-sm">{sub.count}</TableCell>
                        <TableCell className="text-right text-sm">{formatCurrency(sub.avg)}</TableCell>
                        <TableCell className="text-right text-sm">{formatCurrency(sub.min)}</TableCell>
                        <TableCell className="text-right text-sm">{formatCurrency(sub.max)}</TableCell>
                        <TableCell className="text-right text-sm">{formatCurrency(sub.total)}</TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground">
                          {grandTotal > 0 ? ((sub.total / grandTotal) * 100).toFixed(1) : 0}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </React.Fragment>
                );
              })}
              <TableRow className="border-t-2 font-bold">
                <TableCell></TableCell>
                <TableCell>Grand Total</TableCell>
                <TableCell className="text-right">{data.reduce((s, c) => s + c.count, 0)}</TableCell>
                <TableCell className="text-right"></TableCell>
                <TableCell className="text-right"></TableCell>
                <TableCell className="text-right"></TableCell>
                <TableCell className="text-right">{formatCurrency(grandTotal)}</TableCell>
                <TableCell className="text-right">100%</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
