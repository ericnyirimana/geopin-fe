import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Table } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { PageSpinner } from '../../components/ui/Spinner';
import { AddressForm } from './components/AddressForm';
import { useAddresses, useCreateAddress, useDeleteAddress } from '../../hooks/useAddresses';
import { addressesApi } from '../../api/addresses';
import { useAuthStore } from '../../stores/authStore';
import type { Address, AddressCategory } from '../../types';

const CATEGORIES = [
  { value: 'home', label: 'Home' },
  { value: 'office', label: 'Office' },
  { value: 'delivery_point', label: 'Delivery Point' },
  { value: 'other', label: 'Other' },
];

const categoryColor: Record<string, 'blue' | 'green' | 'yellow' | 'slate'> = {
  home: 'green', office: 'blue', delivery_point: 'yellow', other: 'slate',
};

export function AddressesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = useAuthStore(s => s.token);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Address | null>(null);

  const initialLat = searchParams.get('lat');
  const initialLng = searchParams.get('lng');

  const { data, isLoading } = useAddresses({
    search: search || undefined,
    category: (category as AddressCategory) || undefined,
    page,
    limit: 20,
  });

  const { mutateAsync: createAddress, isPending: creating } = useCreateAddress();
  const { mutate: deleteAddress, isPending: deleting } = useDeleteAddress();

  const handleCreate = async (formData: Parameters<typeof createAddress>[0]) => {
    await createAddress(formData);
    setCreateOpen(false);
  };

  const handleExport = () => {
    const url = addressesApi.exportCsvUrl();
    const a = document.createElement('a');
    a.href = `${url}?token=${token}`;
    a.download = 'addresses.csv';
    a.click();
  };

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Addresses"
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={handleExport}>Export CSV</Button>
            <Button size="sm" onClick={() => setCreateOpen(true)}>+ New address</Button>
          </div>
        }
      />

      <div className="flex-1 overflow-auto p-6 space-y-4">
        {/* Filters */}
        <div className="flex gap-3">
          <Input
            placeholder="Search by name or code…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="max-w-xs"
          />
          <Select
            options={[{ value: '', label: 'All categories' }, ...CATEGORIES]}
            value={category}
            onChange={e => { setCategory(e.target.value); setPage(1); }}
            className="w-44"
          />
        </div>

        {isLoading ? (
          <PageSpinner />
        ) : (
          <>
            <Table<Address>
              keyField="id"
              data={data?.data ?? []}
              onRowClick={row => navigate(`/addresses/${row.id}`)}
              emptyMessage="No addresses found. Create your first one!"
              columns={[
                { key: 'code', header: 'Code', render: r => <span className="font-mono text-xs text-blue-700">{r.code}</span> },
                { key: 'name', header: 'Name', render: r => <span className="font-medium">{r.name}</span> },
                { key: 'category', header: 'Category', render: r => <Badge color={categoryColor[r.category]}>{r.category.replace('_', ' ')}</Badge> },
                { key: 'region', header: 'Region' },
                { key: 'userName', header: 'Created by' },
                {
                  key: 'isPublic', header: 'Visibility',
                  render: r => <Badge color={r.isPublic ? 'green' : 'slate'}>{r.isPublic ? 'Public' : 'Private'}</Badge>,
                },
                {
                  key: 'actions', header: '',
                  render: r => (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={e => { e.stopPropagation(); setDeleteTarget(r); }}
                    >
                      Delete
                    </Button>
                  ),
                },
              ]}
            />
            <Pagination
              page={page}
              pageSize={data?.pageSize ?? 20}
              total={data?.total ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New address" size="md">
        <AddressForm
          initial={{ lat: Number(initialLat) || 0, lng: Number(initialLng) || 0 }}
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
          loading={creating}
        />
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete address"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button
              variant="danger"
              loading={deleting}
              onClick={() => {
                if (deleteTarget) {
                  deleteAddress(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
                }
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
