import { useEffect, useRef } from 'react';
import { type GeoJSONSource } from 'mapbox-gl';
import { useMapStore } from '../../stores/mapStore';
import type { Address } from '../../types';

interface AddressPinsProps {
  addresses: Address[];
}

const SOURCE_ID = 'addresses';
const LAYER_ID = 'address-pins';
const HOVERED_LAYER_ID = 'address-pins-hovered';

export function AddressPins({ addresses }: AddressPinsProps) {
  const { map, selectAddress, hoverAddress, hoveredAddressId } = useMapStore();
  const initialized = useRef(false);

  const buildGeojson = (list: Address[]): GeoJSON.FeatureCollection => ({
    type: 'FeatureCollection',
    features: list.map(a => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [a.lng, a.lat] },
      properties: { id: a.id, name: a.name, category: a.category },
    })),
  });

  useEffect(() => {
    if (!map || initialized.current) return;
    initialized.current = true;

    map.addSource(SOURCE_ID, { type: 'geojson', data: buildGeojson(addresses) });

    map.addLayer({
      id: LAYER_ID,
      type: 'circle',
      source: SOURCE_ID,
      paint: {
        'circle-radius': 8,
        'circle-color': '#2563eb',
        'circle-stroke-width': 2,
        'circle-stroke-color': '#fff',
      },
    });

    map.addLayer({
      id: HOVERED_LAYER_ID,
      type: 'circle',
      source: SOURCE_ID,
      filter: ['==', 'id', ''],
      paint: {
        'circle-radius': 10,
        'circle-color': '#1d4ed8',
        'circle-stroke-width': 2.5,
        'circle-stroke-color': '#fff',
      },
    });

    map.on('click', LAYER_ID, (e) => {
      const feature = e.features?.[0];
      if (!feature) return;
      const found = useMapStore.getState().selectedAddress;
      const all = addresses;
      const match = all.find(a => a.id === feature.properties?.id);
      if (match) selectAddress(match !== found ? match : null);
    });

    map.on('mouseenter', LAYER_ID, (e) => {
      map.getCanvas().style.cursor = 'pointer';
      const id = e.features?.[0]?.properties?.id;
      if (id) hoverAddress(id);
    });

    map.on('mouseleave', LAYER_ID, () => {
      map.getCanvas().style.cursor = '';
      hoverAddress(null);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  useEffect(() => {
    if (!map || !initialized.current) return;
    const source = map.getSource(SOURCE_ID) as GeoJSONSource | undefined;
    source?.setData(buildGeojson(addresses));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addresses, map]);

  useEffect(() => {
    if (!map || !initialized.current) return;
    map.setFilter(HOVERED_LAYER_ID, ['==', 'id', hoveredAddressId ?? '']);
  }, [hoveredAddressId, map]);

  return null;
}
