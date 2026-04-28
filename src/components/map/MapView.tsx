import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useMapStore } from '../../stores/mapStore';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN as string;

interface MapViewProps {
  onMapClick?: (lng: number, lat: number) => void;
  children?: React.ReactNode;
}

export function MapView({ onMapClick, children }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { viewport, setViewport, setMap, isAddingAddress, setPendingCoords } = useMapStore();

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [viewport.lng, viewport.lat],
      zoom: viewport.zoom,
    });

    map.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.addControl(new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
    }), 'top-right');

    map.on('move', () => {
      const { lng, lat } = map.getCenter();
      setViewport({ lng, lat, zoom: map.getZoom() });
    });

    map.on('click', (e) => {
      if (useMapStore.getState().isAddingAddress) {
        setPendingCoords({ lng: e.lngLat.lng, lat: e.lngLat.lat });
        onMapClick?.(e.lngLat.lng, e.lngLat.lat);
      }
    });

    map.on('load', () => setMap(map));

    return () => {
      setMap(null);
      map.remove();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = useMapStore.getState().map;
    if (!map) return;
    map.getCanvas().style.cursor = isAddingAddress ? 'crosshair' : '';
  }, [isAddingAddress]);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />
      {isAddingAddress && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-lg">
          Click on the map to place a pin
        </div>
      )}
      {children}
    </div>
  );
}
