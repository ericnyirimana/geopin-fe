import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import { useMapStore } from '../../stores/mapStore';
import type { Route } from '../../types';

interface RouteLayerProps {
  route: Route | null;
}

const SOURCE_ID = 'active-route';
const LAYER_ID = 'active-route-line';

const EMPTY: GeoJSON.Feature = {
  type: 'Feature',
  geometry: { type: 'LineString', coordinates: [] },
  properties: {},
};

export function RouteLayer({ route }: RouteLayerProps) {
  const { map } = useMapStore();
  const initialized = useRef(false);

  useEffect(() => {
    if (!map || initialized.current) return;
    initialized.current = true;

    map.addSource(SOURCE_ID, { type: 'geojson', data: EMPTY });

    map.addLayer({
      id: LAYER_ID,
      type: 'line',
      source: SOURCE_ID,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#2563eb', 'line-width': 4, 'line-opacity': 0.85 },
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  useEffect(() => {
    if (!map || !initialized.current) return;
    const source = map.getSource(SOURCE_ID) as mapboxgl.GeoJSONSource | undefined;
    if (!source) return;

    if (!route) {
      source.setData(EMPTY);
      return;
    }

    source.setData({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: route.coordinates },
      properties: {},
    });

    const bounds = route.coordinates.reduce(
      (b, c) => b.extend(c as [number, number]),
      new mapboxgl.LngLatBounds(
        route.coordinates[0] as [number, number],
        route.coordinates[0] as [number, number]
      )
    );
    map.fitBounds(bounds, { padding: 60 });
  }, [route, map]);

  return null;
}
