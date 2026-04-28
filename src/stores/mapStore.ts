import { create } from 'zustand';
import type { Map as MapboxMap } from 'mapbox-gl';
import type { Address, Route } from '../types';

interface Viewport {
  lng: number;
  lat: number;
  zoom: number;
}

interface MapState {
  map: MapboxMap | null;
  viewport: Viewport;
  selectedAddress: Address | null;
  hoveredAddressId: string | null;
  activeRoute: Route | null;
  isAddingAddress: boolean;
  pendingCoords: { lng: number; lat: number } | null;

  setMap: (map: MapboxMap | null) => void;
  setViewport: (viewport: Partial<Viewport>) => void;
  selectAddress: (address: Address | null) => void;
  hoverAddress: (id: string | null) => void;
  setActiveRoute: (route: Route | null) => void;
  startAddingAddress: () => void;
  cancelAddingAddress: () => void;
  setPendingCoords: (coords: { lng: number; lat: number } | null) => void;
}

export const useMapStore = create<MapState>((set) => ({
  map: null,
  viewport: { lng: 30.0619, lat: -1.9441, zoom: 12 },
  selectedAddress: null,
  hoveredAddressId: null,
  activeRoute: null,
  isAddingAddress: false,
  pendingCoords: null,

  setMap: (map) => set({ map }),

  setViewport: (viewport) =>
    set((s) => ({ viewport: { ...s.viewport, ...viewport } })),

  selectAddress: (address) => set({ selectedAddress: address }),

  hoverAddress: (id) => set({ hoveredAddressId: id }),

  setActiveRoute: (route) => set({ activeRoute: route }),

  startAddingAddress: () => set({ isAddingAddress: true, pendingCoords: null }),

  cancelAddingAddress: () => set({ isAddingAddress: false, pendingCoords: null }),

  setPendingCoords: (coords) => set({ pendingCoords: coords }),
}));
