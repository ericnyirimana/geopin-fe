import { useState } from 'react';
import { Input } from '../../components/ui/Input';
import { Table } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Pagination } from '../../components/ui/Pagination';
import { PageSpinner } from '../../components/ui/Spinner';
import { useGlobalAudit } from '../../hooks/useAdmin';
import type { AuditLogEntry } from '../../types';

const actionColor: Record<string, 'green' | 'red' | 'blue' | 'yellow' | 'slate'> = {
  ADDRESS_CREATED: 'green',
  ADDRESS_DELETED: 'red',
  USER_INVITED: 'blue',
  USER_SUSPENDED: 'red',
  USER_DELETED: 'red',
  LOGIN: 'slate',
  LOGIN_FAILED: 'yellow',
  ORG_SUSPENDED: 'red',
  ORG_DELETED: 'red',
};

export function AdminAuditPage() {
  const [page, setPage] = useState(1);
  const [userId, setUserId] = useState('');
  const [action, setAction] = useState('');

  const { data, isLoading } = useGlobalAudit({
    page,
    limit: 25,
    userId: userId || undefined,
    action: action || undefined,
  });

  return (
    <div className="p-6 space-y-4">
      <div className="flex gap-3">
        <Input
          placeholder="Filter by user ID…"
          value={userId}
          onChange={e => { setUserId(e.target.value); setPage(1); }}
          className="max-w-xs"
        />
        <Input
          placeholder="Filter by action…"
          value={action}
          onChange={e => { setAction(e.target.value); setPage(1); }}
          className="max-w-xs"
        />
      </div>

      {isLoading ? <PageSpinner /> : (
        <>
          <Table<AuditLogEntry>
            keyField="id"
            data={data?.data ?? []}
            emptyMessage="No audit logs found."
            columns={[
              {
                key: 'timestamp', header: 'Time',
                render: r => (
                  <span className="text-xs text-slate-500">
                    {new Date(r.timestamp).toLocaleString()}
                  </span>
                ),
              },
              { key: 'userName', header: 'Actor', render: r => <span className="font-medium text-sm">{r.userName}</span> },
              {
                key: 'action', header: 'Action',
                render: r => (
                  <Badge color={actionColor[r.action] ?? 'slate'}>
                    {r.action.replace(/_/g, ' ').toLowerCase()}
                  </Badge>
                ),
              },
              { key: 'resourceType', header: 'Resource' },
              { key: 'resourceName', header: 'Name' },
              { key: 'orgName', header: 'Organization' },
              {
                key: 'ipAddress', header: 'IP',
                render: r => <span className="text-xs font-mono text-slate-400">{r.ipAddress}</span>,
              },
            ]}
          />
          <Pagination page={page} pageSize={data?.pageSize ?? 25} total={data?.total ?? 0} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
