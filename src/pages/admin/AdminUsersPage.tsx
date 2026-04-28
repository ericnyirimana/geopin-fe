import { useState } from 'react';
import { Input } from '../../components/ui/Input';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { Pagination } from '../../components/ui/Pagination';
import { PageSpinner } from '../../components/ui/Spinner';
import { roleBadge, statusBadge } from '../../components/ui/Badge';
import { useAdminUsers } from '../../hooks/useAdmin';
import { useUpdateUserRole } from '../../hooks/useUsers';
import type { User, UserRole } from '../../types';

export function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<User | null>(null);
  const [roleForm, setRoleForm] = useState<{ role?: UserRole; status?: 'active' | 'suspended' }>({});

  const { data, isLoading } = useAdminUsers({ search: search || undefined, page, limit: 20 });
  const { mutate: updateRole, isPending: updating } = useUpdateUserRole();

  const openEdit = (u: User) => {
    setTarget(u);
    setRoleForm({ role: u.role, status: u.status === 'deleted' ? 'suspended' : u.status });
  };

  const handleSave = () => {
    if (target) {
      updateRole({ userId: target.id, data: roleForm }, { onSuccess: () => setTarget(null) });
    }
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex gap-3">
        <Input
          placeholder="Search users…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          className="max-w-xs"
        />
      </div>

      {isLoading ? <PageSpinner /> : (
        <>
          <Table<User>
            keyField="id"
            data={data?.data ?? []}
            emptyMessage="No users found."
            columns={[
              { key: 'fullName', header: 'Name', render: r => <span className="font-medium">{r.fullName}</span> },
              { key: 'email', header: 'Email' },
              { key: 'orgName', header: 'Organization' },
              { key: 'role', header: 'Role', render: r => roleBadge(r.role) },
              { key: 'status', header: 'Status', render: r => statusBadge(r.status) },
              { key: 'addressCount', header: 'Addresses' },
              {
                key: 'lastActive', header: 'Last active',
                render: r => new Date(r.lastActive).toLocaleDateString(),
              },
              {
                key: 'actions', header: '',
                render: r => <Button variant="ghost" size="sm" onClick={() => openEdit(r)}>Edit</Button>,
              },
            ]}
          />
          <Pagination page={page} pageSize={data?.pageSize ?? 20} total={data?.total ?? 0} onPageChange={setPage} />
        </>
      )}

      <Modal
        open={!!target}
        onClose={() => setTarget(null)}
        title={`Edit user — ${target?.fullName}`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setTarget(null)}>Cancel</Button>
            <Button loading={updating} onClick={handleSave}>Save</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label="Role"
            value={roleForm.role ?? ''}
            onChange={e => setRoleForm(f => ({ ...f, role: e.target.value as UserRole }))}
            options={[
              { value: 'end_user', label: 'End user' },
              { value: 'org_admin', label: 'Org admin' },
              { value: 'super_admin', label: 'Super admin' },
            ]}
          />
          <Select
            label="Status"
            value={roleForm.status ?? ''}
            onChange={e => setRoleForm(f => ({ ...f, status: e.target.value as 'active' | 'suspended' }))}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'suspended', label: 'Suspended' },
            ]}
          />
        </div>
      </Modal>
    </div>
  );
}
