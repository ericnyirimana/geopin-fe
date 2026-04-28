import { useState, useEffect } from 'react';
import { Header } from '../../components/layout/Header';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Table } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { Badge, roleBadge, statusBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import { useAuthStore } from '../../stores/authStore';
import { useOrgSettings, useUpdateOrgSettings, useOrgUsers, useInviteUser, useRemoveOrgUser } from '../../hooks/useOrg';
import type { User } from '../../types';

export function OrgSettingsPage() {
  const user = useAuthStore(s => s.user);
  const orgId = user?.orgId ?? '';

  const { data: settings, isLoading: loadingSettings } = useOrgSettings(orgId);
  const { mutateAsync: updateSettings, isPending: saving } = useUpdateOrgSettings(orgId);
  const { data: members, isLoading: loadingMembers } = useOrgUsers(orgId);
  const { mutateAsync: invite, isPending: inviting } = useInviteUser(orgId);
  const { mutate: removeMember } = useRemoveOrgUser(orgId);

  const [form, setForm] = useState({ name: '', primaryRegion: '', addressCodePrefix: '' });
  const [msg, setMsg] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'end_user' as 'org_admin' | 'end_user' });
  const [removeTarget, setRemoveTarget] = useState<User | null>(null);

  useEffect(() => {
    if (settings) setForm({ name: settings.name, primaryRegion: settings.primaryRegion, addressCodePrefix: settings.addressCodePrefix });
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    await updateSettings(form);
    setMsg('Settings saved.');
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    await invite(inviteForm);
    setInviteOpen(false);
    setInviteForm({ email: '', role: 'end_user' });
  };

  if (loadingSettings) return <PageSpinner />;

  return (
    <div className="flex flex-col h-full">
      <Header title="Organization settings" />
      <div className="flex-1 overflow-auto p-6 space-y-6">
        <div className="max-w-2xl space-y-6">

          {/* Org settings form */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Organization details</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <Input
                label="Name"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required
              />
              <Input
                label="Primary region"
                value={form.primaryRegion}
                onChange={e => setForm(f => ({ ...f, primaryRegion: e.target.value }))}
                placeholder="e.g. RW"
              />
              <Input
                label="Address code prefix"
                value={form.addressCodePrefix}
                onChange={e => setForm(f => ({ ...f, addressCodePrefix: e.target.value }))}
                placeholder="e.g. RW-KGL"
                hint="Format: XX-XXX or XX-XXXX"
              />
              {msg && <p className="text-sm text-green-600">{msg}</p>}
              <Button type="submit" loading={saving}>Save</Button>
            </form>
          </section>

          {/* Members */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-900">Members</h2>
              <Button size="sm" onClick={() => setInviteOpen(true)}>Invite member</Button>
            </div>
            {loadingMembers ? (
              <PageSpinner />
            ) : (
              <Table<User>
                keyField="id"
                data={members?.data ?? []}
                columns={[
                  { key: 'fullName', header: 'Name', render: r => <span className="font-medium">{r.fullName}</span> },
                  { key: 'email', header: 'Email' },
                  { key: 'role', header: 'Role', render: r => roleBadge(r.role) },
                  { key: 'status', header: 'Status', render: r => statusBadge(r.status) },
                  { key: 'addressCount', header: 'Addresses', render: r => <Badge color="slate">{r.addressCount}</Badge> },
                  {
                    key: 'actions', header: '',
                    render: r => r.id !== user?.id ? (
                      <Button variant="ghost" size="sm" onClick={() => setRemoveTarget(r)}>Remove</Button>
                    ) : null,
                  },
                ]}
              />
            )}
          </section>
        </div>
      </div>

      {/* Invite modal */}
      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite member" size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button form="invite-form" type="submit" loading={inviting}>Send invite</Button>
          </>
        }
      >
        <form id="invite-form" onSubmit={handleInvite} className="space-y-4">
          <Input
            label="Email address"
            type="email"
            value={inviteForm.email}
            onChange={e => setInviteForm(f => ({ ...f, email: e.target.value }))}
            required
            autoFocus
          />
          <Select
            label="Role"
            value={inviteForm.role}
            onChange={e => setInviteForm(f => ({ ...f, role: e.target.value as 'org_admin' | 'end_user' }))}
            options={[
              { value: 'end_user', label: 'Member' },
              { value: 'org_admin', label: 'Admin' },
            ]}
          />
        </form>
      </Modal>

      {/* Remove confirm */}
      <Modal
        open={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        title="Remove member"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRemoveTarget(null)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => { if (removeTarget) removeMember(removeTarget.id, { onSuccess: () => setRemoveTarget(null) }); }}
            >
              Remove
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Remove <strong>{removeTarget?.fullName}</strong> from the organization?
        </p>
      </Modal>
    </div>
  );
}
