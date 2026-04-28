import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../../components/layout/Header';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { PageSpinner } from '../../components/ui/Spinner';
import { useRoutes, useDeleteRoute } from '../../hooks/useRoutes';
import type { Route } from '../../types';

export function RoutesPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Route | null>(null);
  const { data, isLoading } = useRoutes({ page, limit: 20 });
  const { mutate: remove, isPending: deleting } = useDeleteRoute();

  return (
    <div className="flex flex-col h-full">
      <Header title="Routes" />

      <div className="flex-1 overflow-auto p-6 space-y-4">
        {isLoading ? (
          <PageSpinner />
        ) : (
          <>
            <Table<Route>
              keyField="id"
              data={data?.data ?? []}
              onRowClick={r => navigate(`/routes/${r.id}`)}
              emptyMessage="No saved routes yet. Use the map to plan and save a route."
              columns={[
                {
                  key: 'name', header: 'Name',
                  render: r => <span className="font-medium">{r.name || `${r.originName} → ${r.destinationName}`}</span>,
                },
                { key: 'originName', header: 'From' },
                { key: 'destinationName', header: 'To' },
                {
                  key: 'distanceKm', header: 'Distance',
                  render: r => `${r.distanceKm.toFixed(1)} km`,
                },
                {
                  key: 'estimatedMinutes', header: 'ETA',
                  render: r => `${r.estimatedMinutes} min`,
                },
                {
                  key: 'qualityScore', header: 'Quality',
                  render: r => (
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{ width: `${r.qualityScore}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-500">{r.qualityScore}</span>
                    </div>
                  ),
                },
                {
                  key: 'createdAt', header: 'Saved',
                  render: r => new Date(r.createdAt).toLocaleDateString(),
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

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete route"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button
              variant="danger"
              loading={deleting}
              onClick={() => {
                if (deleteTarget) {
                  remove(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
                }
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Delete route <strong>{deleteTarget?.name || deleteTarget?.originName}</strong>? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
