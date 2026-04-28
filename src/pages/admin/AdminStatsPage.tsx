import { useAuthStore } from '../../stores/authStore';
import { useOrgStats, usePlatformStats } from '../../hooks/useAdmin';
import { PageSpinner } from '../../components/ui/Spinner';

function StatCard({ label, value, sub }: { label: string; value: number | string; sub?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{label}</p>
      <p className="text-3xl font-bold text-slate-900 mt-2">{value.toLocaleString()}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  );
}

export function AdminStatsPage() {
  const user = useAuthStore(s => s.user);
  const isSuperAdmin = user?.role === 'super_admin';

  const { data: orgStats, isLoading: loadingOrg } = useOrgStats(user?.orgId ?? '');
  const { data: platform, isLoading: loadingPlatform } = usePlatformStats();

  if (loadingOrg || loadingPlatform) return <PageSpinner />;

  return (
    <div className="p-6 space-y-8">
      {/* Org stats */}
      {orgStats && (
        <section>
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">Organization</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard label="Total users" value={orgStats.totalUsers} />
            <StatCard label="Total addresses" value={orgStats.totalAddresses} />
            <StatCard label="This month" value={orgStats.addressesThisMonth} sub="new addresses" />
            <StatCard label="Active routes" value={orgStats.activeRoutes} />
          </div>

          {orgStats.topUsers.length > 0 && (
            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Top contributors</h3>
              <div className="space-y-2">
                {orgStats.topUsers.map((u, i) => (
                  <div key={u.userId} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 w-4">{i + 1}</span>
                      <span className="text-sm font-medium text-slate-800">{u.userName}</span>
                    </div>
                    <span className="text-sm text-slate-500">{u.addressCount} addresses</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Platform stats (super admin only) */}
      {isSuperAdmin && platform && (
        <section>
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">Platform</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard label="Organizations" value={platform.totalOrganizations} />
            <StatCard label="Total users" value={platform.totalUsers} />
            <StatCard label="Total addresses" value={platform.totalAddresses} />
            <StatCard label="Logins today" value={platform.loginsToday} />
          </div>
        </section>
      )}
    </div>
  );
}
