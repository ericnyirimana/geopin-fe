import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { MapView } from '../components/map/MapView';
import { AddressPins } from '../components/map/AddressPins';
import { RouteLayer } from '../components/map/RouteLayer';
import { RoutePlanner } from '../components/map/RoutePlanner';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageSpinner } from '../components/ui/Spinner';
import { AddressForm } from './addresses/components/AddressForm';
import { useAddresses, useCreateAddress } from '../hooks/useAddresses';
import { useMapStore } from '../stores/mapStore';
import type { Address } from '../types';

type SidebarView = 'addresses' | 'planner';

const categoryColor: Record<string, 'blue' | 'green' | 'yellow' | 'slate'> = {
  home: 'green',
  office: 'blue',
  delivery_point: 'yellow',
  other: 'slate',
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { data, isLoading } = useAddresses({ limit: 200 });
  const {
    map,
    selectedAddress,
    selectAddress,
    activeRoute,
    setActiveRoute,
    startAddingAddress,
    isAddingAddress,
    cancelAddingAddress,
  } = useMapStore();

  const [sidebarView, setSidebarView] = useState<SidebarView>('addresses');
  const [pendingCoords, setPendingCoords] = useState<{ lng: number; lat: number } | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const { mutateAsync: createAddress, isPending: creating } = useCreateAddress();

  const addresses = data?.data ?? [];

  const handleMapClick = (lng: number, lat: number) => {
    if (isAddingAddress) setPendingCoords({ lng, lat });
  };

  const flyTo = (address: Address) => {
    map?.flyTo({ center: [address.lng, address.lat], zoom: 15, duration: 800 });
    selectAddress(address);
  };

  const openPlanner = () => {
    setSidebarView('planner');
    selectAddress(null);
  };

  const closePlanner = () => {
    setSidebarView('addresses');
    setActiveRoute(null);
  };

  const openCreateModal = () => {
    setCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    setCreateModalOpen(false);
    setPendingCoords(null);
    cancelAddingAddress();
  };

  const handleCreateAddress = async (data: {
    name: string;
    category: Parameters<typeof createAddress>[0]['category'];
    description: string;
    lat: number;
    lng: number;
    isPublic: boolean;
  }) => {
    await createAddress(data);
    closeCreateModal();
  };

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Dashboard"
        actions={
          <div className="flex gap-2">
            {sidebarView === 'planner' ? (
              <Button variant="secondary" size="sm" onClick={closePlanner}>← Addresses</Button>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={openPlanner}
                  icon={
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                  }
                >
                  Plan route
                </Button>
                {isAddingAddress ? (
                  <Button variant="secondary" size="sm" onClick={cancelAddingAddress}>Cancel</Button>
                ) : (
                  <Button size="sm" onClick={startAddingAddress}>+ Add address</Button>
                )}
              </>
            )}
          </div>
        }
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-72 flex-shrink-0 flex flex-col border-r border-slate-200 bg-white overflow-hidden">

          {sidebarView === 'planner' ? (
            <RoutePlanner myAddresses={addresses} onClose={closePlanner} />
          ) : (
            <>
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                  {addresses.length} addresses
                </p>
              </div>
              <div className="flex-1 overflow-y-auto">
                {isLoading ? (
                  <PageSpinner />
                ) : addresses.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full gap-3 px-4 text-center">
                    <svg className="h-12 w-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                    <p className="text-sm text-slate-400">No addresses yet.<br />Click the map to add one.</p>
                  </div>
                ) : (
                  addresses.map(a => (
                    <button
                      key={a.id}
                      onClick={() => flyTo(a)}
                      className={`w-full text-left px-4 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors ${
                        selectedAddress?.id === a.id ? 'bg-blue-50 border-l-2 border-l-blue-600' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-800 truncate">{a.name}</p>
                          <p className="text-xs text-slate-400 truncate mt-0.5">{a.region}</p>
                        </div>
                        <Badge color={categoryColor[a.category] ?? 'slate'}>
                          {a.category.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 font-mono">{a.code}</p>
                    </button>
                  ))
                )}
              </div>
            </>
          )}
        </div>

        {/* Map */}
        <div className="flex-1 relative">
          <MapView onMapClick={handleMapClick}>
            <AddressPins addresses={addresses} />
            <RouteLayer route={activeRoute} />

            {/* Active route info banner */}
            {activeRoute && sidebarView !== 'planner' && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-xl bg-white border border-slate-200 shadow-lg px-4 py-2.5">
                <div className="flex items-center gap-3 text-sm">
                  <span className="font-medium text-slate-700">{activeRoute.originName}</span>
                  <svg className="h-4 w-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                  <span className="font-medium text-slate-700">{activeRoute.destinationName}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-600">{activeRoute.distanceKm} km</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-600">{activeRoute.estimatedMinutes} min</span>
                </div>
                <button onClick={() => setActiveRoute(null)} className="text-slate-400 hover:text-slate-600">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}

            {/* Selected address popup */}
            {selectedAddress && sidebarView !== 'planner' && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-80 rounded-xl bg-white border border-slate-200 shadow-xl p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{selectedAddress.name}</p>
                    <p className="text-xs font-mono text-blue-600 mt-0.5">{selectedAddress.code}</p>
                  </div>
                  <button onClick={() => selectAddress(null)} className="text-slate-400 hover:text-slate-600">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-2">{selectedAddress.reverseGeocodedAddress}</p>
                <div className="flex gap-2 mt-3">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="flex-1 justify-center"
                    onClick={() => navigate(`/addresses/${selectedAddress.id}`)}
                  >
                    View details
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 justify-center"
                    onClick={openPlanner}
                    icon={
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                    }
                  >
                    Route here
                  </Button>
                </div>
              </div>
            )}

            {/* New address prompt */}
            {pendingCoords && isAddingAddress && !createModalOpen && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-80 rounded-xl bg-white border border-slate-200 shadow-xl p-4">
                <p className="text-sm font-medium text-slate-800">Place an address here?</p>
                <p className="text-xs text-slate-500 mt-1">
                  {pendingCoords.lat.toFixed(5)}, {pendingCoords.lng.toFixed(5)}
                </p>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" className="flex-1 justify-center" onClick={openCreateModal}>
                    Create here
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setPendingCoords(null)}>Cancel</Button>
                </div>
              </div>
            )}
          </MapView>
        </div>
      </div>

      {/* Create address modal */}
      <Modal open={createModalOpen} onClose={closeCreateModal} title="New address" size="md">
        {pendingCoords && (
          <AddressForm
            initial={{ lat: pendingCoords.lat, lng: pendingCoords.lng }}
            onSubmit={handleCreateAddress}
            onCancel={closeCreateModal}
            loading={creating}
          />
        )}
      </Modal>
    </div>
  );
}
