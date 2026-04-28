export interface DirectionsResult {
  coordinates: [number, number][];
  distanceKm: number;
  estimatedMinutes: number;
  qualityScore: number;
}

export async function getDirections(
  originLng: number,
  originLat: number,
  destLng: number,
  destLat: number,
): Promise<DirectionsResult> {
  const token = import.meta.env.VITE_MAPBOX_TOKEN as string;
  const coords = `${originLng},${originLat};${destLng},${destLat}`;
  const url =
    `https://api.mapbox.com/directions/v5/mapbox/driving/${coords}` +
    `?access_token=${token}&overview=full&geometries=geojson`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('Directions request failed');

  const data = await res.json() as {
    routes?: { distance: number; duration: number; geometry: { coordinates: [number, number][] } }[];
    message?: string;
  };

  if (!data.routes?.length) {
    throw new Error(data.message ?? 'No route found between these locations');
  }

  const route = data.routes[0];
  const distanceKm = Math.round((route.distance / 1000) * 10) / 10;
  const estimatedMinutes = Math.max(1, Math.round(route.duration / 60));

  const straightKm = haversineKm(originLat, originLng, destLat, destLng);
  const qualityScore = Math.min(100, Math.round((straightKm / (route.distance / 1000)) * 100));

  return {
    coordinates: route.geometry.coordinates,
    distanceKm,
    estimatedMinutes,
    qualityScore,
  };
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
