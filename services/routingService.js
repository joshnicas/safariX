// services/routingService.js
const ORS_BASE = 'https://api.openrouteservice.org/v2/directions/driving-car/geojson';

async function fetchWithTimeout(url, options = {}, timeout = 15000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return res;
  } finally {
    clearTimeout(id);
  }
}

function validateCoords(point, name) {
  if (!point || typeof point.latitude !== 'number' || typeof point.longitude !== 'number') {
    throw new Error(`${name} must include numeric latitude and longitude`);
  }
}

export async function getRoute(from, to, apiKey) {
  validateCoords(from, 'Start location');
  validateCoords(to, 'End location');
  if (!apiKey || typeof apiKey !== 'string' || apiKey.trim().length === 0) {
    throw new Error('OpenRouteService API key is required');
  }

  const body = {
    coordinates: [
      [from.longitude, from.latitude],
      [to.longitude, to.latitude],
    ],
  };

  const response = await fetchWithTimeout(ORS_BASE, {
    method: 'POST',
    headers: {
      Authorization: apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  }, 20000);

  if (!response.ok) {
    const text = await response.text().catch(() => 'Unable to read response body');
    throw new Error(`OpenRouteService error ${response.status}: ${text}`);
  }

  const data = await response.json();
  const feature = data?.features?.[0];
  if (!feature || feature.type !== 'Feature' || !feature.geometry || feature.geometry.type !== 'LineString') {
    throw new Error('OpenRouteService returned an unexpected response format');
  }

  const coordinates = feature.geometry.coordinates.map(([lon, lat]) => ({ latitude: lat, longitude: lon }));
  const summary = feature.properties?.summary || {};
  const distanceKm = typeof summary.distance === 'number' ? +(summary.distance / 1000).toFixed(2) : 0;
  const durationMin = typeof summary.duration === 'number' ? Math.round(summary.duration / 60) : 0;

  return { coordinates, distanceKm, durationMin };
}

export default { getRoute };
