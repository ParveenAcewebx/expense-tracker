'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { userApi } from '@/lib/api';
import { UserTable } from '@/components/admin/UserTable';
import { InviteUserForm } from '@/components/admin/InviteUserForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { toast } from '@/hooks/useToast';
import { UserPlus } from 'lucide-react';

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);

  const { data, isLoading, mutate } = useSWR(
    ['admin-users', page, search],
    () => userApi.list({ page, limit: 10, search })
  );

  const handleAction = async (action, user) => {
    try {
      if (action === 'activate') await userApi.activate(user.id);
      else if (action === 'deactivate') await userApi.deactivate(user.id);
      else if (action === 'resend') await userApi.resendInvite(user.id);
      toast({ title: `User ${action}d successfully` });
      mutate();
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground">Manage user accounts</p>
        </div>
        <Button onClick={() => setInviteOpen(true)}>
          <UserPlus className="h-4 w-4 mr-2" /> Invite User
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <Input
            placeholder="Search users..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="max-w-sm"
          />
          <UserTable
            users={data?.data || []}
            pagination={data?.pagination || { total: 0, page: 1, limit: 10, totalPages: 0 }}
            onPageChange={setPage}
            onActivate={(user) => handleAction('activate', user)}
            onDeactivate={(user) => handleAction('deactivate', user)}
            onResendInvite={(user) => handleAction('resend', user)}
          />
        </CardContent>
      </Card>

      <InviteUserForm
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onSuccess={() => mutate()}
      />
    </div>
  );
}
