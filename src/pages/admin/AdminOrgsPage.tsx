import { useState } from 'react';
import { Input } from '../../components/ui/Input';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Pagination } from '../../components/ui/Pagination';
import { PageSpinner } from '../../components/ui/Spinner';
import { useAdminOrgs, useCreateOrg, useSuspendOrg, useDeleteOrg } from '../../hooks/useAdmin';
import type { Organization } from '../../types';

export function AdminOrgsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [suspendTarget, setSuspendTarget] = useState<Organization | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Organization | null>(null);
  const [form, setForm] = useState({ name: '', primaryRegion: '', ownerEmail: '', ownerName: '' });

  const { data, isLoading } = useAdminOrgs({ search: search || undefined, page, limit: 20 });
  const { mutateAsync: createOrg, isPending: creating } = useCreateOrg();
  const { mutate: suspendOrg, isPending: suspending } = useSuspendOrg();
  const { mutate: deleteOrg, isPending: deleting } = useDeleteOrg();

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createOrg(form);
    setCreateOpen(false);
    setForm({ name: '', primaryRegion: '', ownerEmail: '', ownerName: '' });
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <Input
          placeholder="Search organizations…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          className="max-w-xs"
        />
        <Button size="sm" onClick={() => setCreateOpen(true)}>+ New organization</Button>
      </div>

      {isLoading ? <PageSpinner /> : (
        <>
          <Table<Organization>
            keyField="id"
            data={data?.data ?? []}
            emptyMessage="No organizations found."
            columns={[
              { key: 'name', header: 'Name', render: r => <span className="font-medium">{r.name}</span> },
              { key: 'ownerName', header: 'Owner' },
              { key: 'primaryRegion', header: 'Region' },
              { key: 'userCount', header: 'Users' },
              { key: 'addressCount', header: 'Addresses' },
              {
                key: 'status', header: 'Status',
                render: r => <Badge color={r.status === 'active' ? 'green' : 'red'}>{r.status}</Badge>,
              },
              {
                key: 'createdAt', header: 'Created',
                render: r => new Date(r.createdAt).toLocaleDateString(),
              },
              {
                key: 'actions', header: '',
                render: r => (
                  <div className="flex gap-1">
                    {r.status === 'active' && (
                      <Button variant="ghost" size="sm" onClick={() => setSuspendTarget(r)}>Suspend</Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(r)}>Delete</Button>
                  </div>
                ),
              },
            ]}
          />
          <Pagination page={page} pageSize={data?.pageSize ?? 20} total={data?.total ?? 0} onPageChange={setPage} />
        </>
      )}

      {/* Create */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New organization" size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button form="create-org-form" type="submit" loading={creating}>Create</Button>
          </>
        }
      >
        <form id="create-org-form" onSubmit={handleCreate} className="space-y-4">
          <Input label="Organization name" value={form.name} onChange={set('name')} required />
          <Input label="Primary region" value={form.primaryRegion} onChange={set('primaryRegion')} placeholder="e.g. RW" required />
          <Input label="Owner name" value={form.ownerName} onChange={set('ownerName')} required />
          <Input label="Owner email" type="email" value={form.ownerEmail} onChange={set('ownerEmail')} required />
        </form>
      </Modal>

      {/* Suspend confirm */}
      <Modal open={!!suspendTarget} onClose={() => setSuspendTarget(null)} title="Suspend organization" size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSuspendTarget(null)}>Cancel</Button>
            <Button variant="danger" loading={suspending}
              onClick={() => { if (suspendTarget) suspendOrg(suspendTarget.id, { onSuccess: () => setSuspendTarget(null) }); }}
            >Suspend</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">Suspend <strong>{suspendTarget?.name}</strong> and all its users?</p>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete organization" size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" loading={deleting}
              onClick={() => { if (deleteTarget) deleteOrg(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) }); }}
            >Delete permanently</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Permanently delete <strong>{deleteTarget?.name}</strong> and all associated data? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
