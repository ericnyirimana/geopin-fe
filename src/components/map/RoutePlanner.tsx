import { useState, useMemo } from 'react';
import clsx from 'clsx';
import { AddressPicker } from './AddressPicker';
import { Button } from '../ui/Button';
import { getDirections, type DirectionsResult } from '../../lib/directions';
import { useMapStore } from '../../stores/mapStore';
import { useAddresses } from '../../hooks/useAddresses';
import { useSaveRoute } from '../../hooks/useRoutes';
import type { Address, Route } from '../../types';

type FromMode = 'current' | 'address';

interface CurrentCoords {
  lat: number;
  lng: number;
  label: string;
}

interface RoutePlannerProps {
  /** Logged-in user's own addresses — shown as the default (no-query) list */
  myAddresses: Address[];
  onClose: () => void;
}

export function RoutePlanner({ myAddresses, onClose }: RoutePlannerProps) {
  const { map, setActiveRoute } = useMapStore();

  /** Fetch all org addresses for the search pool */
  const { data: orgData } = useAddresses({ scope: 'org', limit: 500 });
  const orgAddresses = useMemo(() => orgData?.data ?? myAddresses, [orgData, myAddresses]);

  const [fromMode, setFromMode] = useState<FromMode>('current');
  const [currentCoords, setCurrentCoords] = useState<CurrentCoords | null>(null);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState('');

  const [fromAddress, setFromAddress] = useState<Address | null>(null);
  const [toAddress, setToAddress] = useState<Address | null>(null);

  const [calculating, setCalculating] = useState(false);
  const [calcError, setCalcError] = useState('');
  const [result, setResult] = useState<DirectionsResult | null>(null);

  const { mutateAsync: saveRoute, isPending: saving } = useSaveRoute();
  const [saved, setSaved] = useState(false);

  // Geolocation
  const handleLocate = () => {
    if (!navigator.geolocation) {
      setLocateError('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setLocateError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCurrentCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'My location',
        });
        setLocating(false);
        // Fly map to current location
        map?.flyTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 14, duration: 800 });
      },
      () => {
        setLocateError('Could not get your location. Check browser permissions.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const fromReady = fromMode === 'current' ? !!currentCoords : !!fromAddress;
  const toReady = !!toAddress;
  const canCalculate = fromReady && toReady;

  const getOrigin = (): { lat: number; lng: number; name: string } => {
    if (fromMode === 'current' && currentCoords) {
      return { lat: currentCoords.lat, lng: currentCoords.lng, name: 'My location' };
    }
    return { lat: fromAddress!.lat, lng: fromAddress!.lng, name: fromAddress!.name };
  };

  const handleCalculate = async () => {
    if (!canCalculate) return;
    setCalcError('');
    setResult(null);
    setSaved(false);
    setCalculating(true);

    const origin = getOrigin();

    try {
      const directions = await getDirections(
        origin.lng, origin.lat,
        toAddress!.lng, toAddress!.lat,
      );
      setResult(directions);

      // Preview route on map
      setActiveRoute({
        id: '',
        name: `${origin.name} → ${toAddress!.name}`,
        originLat: origin.lat,
        originLng: origin.lng,
        originName: origin.name,
        destinationId: toAddress!.id,
        destinationName: toAddress!.name,
        coordinates: directions.coordinates,
        distanceKm: directions.distanceKm,
        estimatedMinutes: directions.estimatedMinutes,
        qualityScore: directions.qualityScore,
        userId: '',
        createdAt: new Date().toISOString(),
      } satisfies Route);
    } catch (err) {
      setCalcError(err instanceof Error ? err.message : 'Failed to calculate route.');
    } finally {
      setCalculating(false);
    }
  };

  const handleSave = async () => {
    if (!result || !toAddress) return;
    const origin = getOrigin();

    await saveRoute({
      name: `${origin.name} → ${toAddress.name}`,
      originLat: origin.lat,
      originLng: origin.lng,
      originName: origin.name,
      destinationId: toAddress.id,
      destinationName: toAddress.name,
      coordinates: result.coordinates,
      distanceKm: result.distanceKm,
      estimatedMinutes: result.estimatedMinutes,
      qualityScore: result.qualityScore,
    });
    setSaved(true);
  };

  const handleClear = () => {
    setResult(null);
    setCalcError('');
    setSaved(false);
    setActiveRoute(null);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <svg className="h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
          <span className="text-sm font-semibold text-slate-900">Plan a route</span>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">

        {/* FROM */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-400">From</label>
            <div className="flex gap-1 rounded-lg bg-slate-100 p-0.5">
              {(['current', 'address'] as FromMode[]).map(mode => (
                <button
                  key={mode}
                  onClick={() => { setFromMode(mode); setResult(null); setSaved(false); setActiveRoute(null); }}
                  className={clsx(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                    fromMode === mode
                      ? 'bg-white text-slate-800 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  )}
                >
                  {mode === 'current' ? 'My location' : 'Address'}
                </button>
              ))}
            </div>
          </div>

          {fromMode === 'current' ? (
            <div>
              {currentCoords ? (
                <div className="flex items-center gap-2 rounded-lg border border-green-400 bg-green-50 px-3 py-2">
                  <span className="h-2 w-2 rounded-full bg-green-500 shrink-0 animate-pulse" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">My location</p>
                    <p className="text-[10px] font-mono text-slate-500">
                      {currentCoords.lat.toFixed(5)}, {currentCoords.lng.toFixed(5)}
                    </p>
                  </div>
                  <button
                    onClick={() => { setCurrentCoords(null); setResult(null); setSaved(false); setActiveRoute(null); }}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full justify-center"
                  loading={locating}
                  onClick={handleLocate}
                  icon={
                    !locating ? (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    ) : undefined
                  }
                >
                  {locating ? 'Getting location…' : 'Use my current location'}
                </Button>
              )}
              {locateError && <p className="text-xs text-red-500 mt-1">{locateError}</p>}
            </div>
          ) : (
            <AddressPicker
              addresses={orgAddresses}
              defaultAddresses={myAddresses}
              value={fromAddress}
              onChange={a => { setFromAddress(a); setResult(null); setSaved(false); setActiveRoute(null); }}
              placeholder="Name or address code…"
            />
          )}
        </div>

        {/* Swap / divider */}
        <div className="flex items-center gap-2">
          <div className="flex-1 border-t border-dashed border-slate-200" />
          <svg className="h-4 w-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
          <div className="flex-1 border-t border-dashed border-slate-200" />
        </div>

        {/* TO */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-400">To</label>
          <AddressPicker
            addresses={orgAddresses}
            defaultAddresses={myAddresses}
            value={toAddress}
            onChange={a => { setToAddress(a); setResult(null); setSaved(false); setActiveRoute(null); }}
            placeholder="Name or address code…"
          />
        </div>

        {/* Calculate button */}
        <Button
          className="w-full justify-center"
          loading={calculating}
          disabled={!canCalculate}
          onClick={handleCalculate}
        >
          {calculating ? 'Calculating…' : 'Calculate route'}
        </Button>

        {calcError && (
          <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-600">
            {calcError}
          </p>
        )}

        {/* Result */}
        {result && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-blue-600">
              <div className="flex items-center gap-4 text-white">
                <div className="text-center">
                  <p className="text-lg font-bold leading-none">{result.distanceKm} km</p>
                  <p className="text-[10px] opacity-75 mt-0.5">distance</p>
                </div>
                <div className="w-px h-8 bg-white/30" />
                <div className="text-center">
                  <p className="text-lg font-bold leading-none">{result.estimatedMinutes} min</p>
                  <p className="text-[10px] opacity-75 mt-0.5">driving</p>
                </div>
                <div className="w-px h-8 bg-white/30" />
                <div className="text-center">
                  <p className="text-lg font-bold leading-none">{result.qualityScore}</p>
                  <p className="text-[10px] opacity-75 mt-0.5">quality</p>
                </div>
              </div>
            </div>

            {/* Quality bar */}
            <div className="px-4 py-2">
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={clsx(
                      'h-full rounded-full transition-all',
                      result.qualityScore >= 70 ? 'bg-green-500' :
                      result.qualityScore >= 40 ? 'bg-yellow-500' : 'bg-red-400'
                    )}
                    style={{ width: `${result.qualityScore}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">
                  {result.qualityScore >= 70 ? 'Direct route' :
                   result.qualityScore >= 40 ? 'Moderate detour' : 'Long detour'}
                </span>
              </div>
            </div>

            <div className="flex gap-2 px-4 pb-4">
              {saved ? (
                <div className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-green-100 border border-green-300 py-2">
                  <svg className="h-4 w-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-sm font-medium text-green-700">Route saved!</span>
                </div>
              ) : (
                <Button
                  size="sm"
                  className="flex-1 justify-center"
                  loading={saving}
                  onClick={handleSave}
                >
                  Save route
                </Button>
              )}
              <Button size="sm" variant="secondary" onClick={handleClear}>
                Clear
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
