import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { PageSpinner } from '../../components/ui/Spinner';
import { AddressForm } from './components/AddressForm';
import { useAddress, useUpdateAddress, useDeleteAddress, useShareAddress } from '../../hooks/useAddresses';

const categoryColor: Record<string, 'blue' | 'green' | 'yellow' | 'slate'> = {
  home: 'green', office: 'blue', delivery_point: 'yellow', other: 'slate',
};

export function AddressDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: address, isLoading } = useAddress(id!);
  const { mutateAsync: update, isPending: updating } = useUpdateAddress();
  const { mutate: remove, isPending: deleting } = useDeleteAddress();
  const { mutate: share, isPending: sharing } = useShareAddress();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  if (isLoading) return <PageSpinner />;
  if (!address) return <div className="p-8 text-slate-500">Address not found.</div>;

  const handleShare = () => {
    share(address.id, {
      onSuccess: (data) => setShareUrl(data.shareUrl),
    });
  };

  return (
    <div className="flex flex-col h-full">
      <Header
        title={address.name}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>Edit</Button>
            <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>Delete</Button>
          </div>
        }
      />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl space-y-6">
          {/* Info card */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">{address.name}</h2>
                <p className="text-sm font-mono text-blue-700 mt-1">{address.code}</p>
              </div>
              <div className="flex gap-2">
                <Badge color={categoryColor[address.category] ?? 'slate'}>
                  {address.category.replace('_', ' ')}
                </Badge>
                <Badge color={address.isPublic ? 'green' : 'slate'}>
                  {address.isPublic ? 'Public' : 'Private'}
                </Badge>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-slate-500">Region</dt>
                <dd className="font-medium text-slate-800 mt-0.5">{address.region || '—'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Created by</dt>
                <dd className="font-medium text-slate-800 mt-0.5">{address.userName}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Coordinates</dt>
                <dd className="font-mono text-xs text-slate-800 mt-0.5">
                  {address.lat.toFixed(6)}, {address.lng.toFixed(6)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Created</dt>
                <dd className="font-medium text-slate-800 mt-0.5">
                  {new Date(address.createdAt).toLocaleDateString()}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500">Geocoded address</dt>
                <dd className="font-medium text-slate-800 mt-0.5">{address.reverseGeocodedAddress}</dd>
              </div>
              {address.description && (
                <div className="col-span-2">
                  <dt className="text-slate-500">Description</dt>
                  <dd className="text-slate-700 mt-0.5">{address.description}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Share */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Share this address</h3>
            {shareUrl ? (
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={shareUrl}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-700 bg-slate-50"
                />
                <Button size="sm" onClick={() => navigator.clipboard.writeText(shareUrl)}>Copy</Button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Button size="sm" variant="secondary" loading={sharing} onClick={handleShare}>
                  Generate share link
                </Button>
                <p className="text-xs text-slate-400">Anyone with the link can view this address</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit address" size="md">
        <AddressForm
          initial={address}
          onSubmit={async (data) => {
            await update({ id: address.id, data });
            setEditOpen(false);
          }}
          onCancel={() => setEditOpen(false)}
          loading={updating}
        />
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete address"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              loading={deleting}
              onClick={() => remove(address.id, { onSuccess: () => navigate('/addresses') })}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to delete <strong>{address.name}</strong>? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
