import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import { PageSpinner } from '../../components/ui/Spinner';
import { MapView } from '../../components/map/MapView';
import { RouteLayer } from '../../components/map/RouteLayer';
import { useRoute, useDeleteRoute } from '../../hooks/useRoutes';

export function RouteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: route, isLoading } = useRoute(id!);
  const { mutate: remove, isPending: deleting } = useDeleteRoute();

  if (isLoading) return <PageSpinner />;
  if (!route) return <div className="p-8 text-slate-500">Route not found.</div>;

  return (
    <div className="flex flex-col h-full">
      <Header
        title={route.name || `${route.originName} → ${route.destinationName}`}
        actions={
          <Button variant="danger" size="sm" loading={deleting}
            onClick={() => remove(route.id, { onSuccess: () => navigate('/routes') })}>
            Delete
          </Button>
        }
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Stats panel */}
        <div className="w-64 flex-shrink-0 border-r border-slate-200 bg-white p-5 space-y-5 overflow-y-auto">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">Route info</p>
            <dl className="space-y-3">
              <Stat label="From" value={route.originName} />
              <Stat label="To" value={route.destinationName} />
              <Stat label="Distance" value={`${route.distanceKm.toFixed(1)} km`} />
              <Stat label="Estimated time" value={`${route.estimatedMinutes} min`} />
              <Stat label="Quality score" value={`${route.qualityScore}/100`} />
              <Stat label="Saved" value={new Date(route.createdAt).toLocaleDateString()} />
            </dl>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Route quality</p>
            <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
              <div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${route.qualityScore}%` }} />
            </div>
            <p className="text-xs text-slate-400 mt-1">{route.qualityScore}% directness ratio</p>
          </div>
        </div>

        {/* Map */}
        <div className="flex-1">
          <MapView>
            <RouteLayer route={route} />
          </MapView>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="text-sm font-medium text-slate-800 mt-0.5">{value}</dd>
    </div>
  );
}
