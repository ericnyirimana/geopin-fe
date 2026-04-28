import { useState } from 'react';
import { Header } from '../../components/layout/Header';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../stores/authStore';
import { useUpdateProfile, useChangePassword } from '../../hooks/useUsers';

export function ProfilePage() {
  const user = useAuthStore(s => s.user);
  const updateUser = useAuthStore(s => s.updateUser);

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName ?? '',
    email: user?.email ?? '',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwError, setPwError] = useState('');

  const { mutateAsync: updateProfile, isPending: savingProfile } = useUpdateProfile(user?.id ?? '');
  const { mutateAsync: changePassword, isPending: savingPw } = useChangePassword(user?.id ?? '');

  const handleProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    const updated = await updateProfile(profileForm);
    updateUser(updated);
    setProfileMsg('Profile updated successfully.');
  };

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwMsg('');
    if (pwForm.newPassword !== pwForm.confirm) {
      setPwError('New passwords do not match.');
      return;
    }
    try {
      await changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwMsg('Password changed successfully.');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err: unknown) {
      setPwError(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? 'Failed to change password.'
      );
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Header title="Settings" />
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-xl space-y-6">

          {/* Profile */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Profile</h2>
            <form onSubmit={handleProfile} className="space-y-4">
              <Input
                label="Full name"
                value={profileForm.fullName}
                onChange={e => setProfileForm(f => ({ ...f, fullName: e.target.value }))}
                required
              />
              <Input
                label="Email"
                type="email"
                value={profileForm.email}
                onChange={e => setProfileForm(f => ({ ...f, email: e.target.value }))}
                required
              />
              {profileMsg && <p className="text-sm text-green-600">{profileMsg}</p>}
              <Button type="submit" loading={savingProfile}>Save changes</Button>
            </form>
          </section>

          {/* Organization */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-1">Organization</h2>
            <p className="text-sm text-slate-500 mb-4">{user?.orgName}</p>
            <dl className="space-y-2 text-sm">
              <div className="flex gap-4">
                <dt className="w-24 text-slate-400">Role</dt>
                <dd className="text-slate-800 capitalize">{user?.role.replace('_', ' ')}</dd>
              </div>
              <div className="flex gap-4">
                <dt className="w-24 text-slate-400">Status</dt>
                <dd className="text-slate-800 capitalize">{user?.status}</dd>
              </div>
              <div className="flex gap-4">
                <dt className="w-24 text-slate-400">Addresses</dt>
                <dd className="text-slate-800">{user?.addressCount}</dd>
              </div>
            </dl>
          </section>

          {/* Change password */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Change password</h2>
            <form onSubmit={handlePassword} className="space-y-4">
              <Input
                label="Current password"
                type="password"
                value={pwForm.currentPassword}
                onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
                required
              />
              <Input
                label="New password"
                type="password"
                value={pwForm.newPassword}
                onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
                required
                minLength={8}
              />
              <Input
                label="Confirm new password"
                type="password"
                value={pwForm.confirm}
                onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))}
                required
              />
              {pwError && <p className="text-sm text-red-600">{pwError}</p>}
              {pwMsg && <p className="text-sm text-green-600">{pwMsg}</p>}
              <Button type="submit" loading={savingPw}>Update password</Button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
