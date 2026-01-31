'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/EmptyState';
import { formatDate } from '@/lib/formatters';
import { Users, UserCheck, UserX, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';

const statusVariant = {
  active: 'success',
  invited: 'warning',
  inactive: 'destructive',
};

export function UserTable({ users, pagination, onPageChange, onActivate, onDeactivate, onResendInvite }) {
  if (users.length === 0) {
    return <EmptyState title="No users found" icon={Users} />;
  }

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">{user.name}</TableCell>
              <TableCell className="text-muted-foreground">{user.email}</TableCell>
              <TableCell>
                <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                  {user.role}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={statusVariant[user.status] || 'secondary'}>
                  {user.status}
                </Badge>
              </TableCell>
              <TableCell>{formatDate(user.createdAt)}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  {user.status === 'inactive' && (
                    <Button variant="ghost" size="sm" onClick={() => onActivate(user)}>
                      <UserCheck className="h-4 w-4 mr-1" /> Activate
                    </Button>
                  )}
                  {user.status === 'active' && (
                    <Button variant="ghost" size="sm" onClick={() => onDeactivate(user)}>
                      <UserX className="h-4 w-4 mr-1" /> Deactivate
                    </Button>
                  )}
                  {user.status === 'invited' && (
                    <Button variant="ghost" size="sm" onClick={() => onResendInvite(user)}>
                      <RefreshCw className="h-4 w-4 mr-1" /> Resend
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-2 py-4">
          <p className="text-sm text-muted-foreground">
            Showing {((pagination.page - 1) * pagination.limit) + 1}-{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
          </p>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled={pagination.page <= 1} onClick={() => onPageChange(pagination.page - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" disabled={pagination.page >= pagination.totalPages} onClick={() => onPageChange(pagination.page + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
