import { OSRM_BASE_URL } from "../maps/mapConfig";

/**
 * Fetch road-snapped route geometry from OSRM.
 * @param {Array<{latitude: number, longitude: number}>} stops
 * @returns {Promise<{ coordinates: Array<[number, number]>, distanceKm: number, durationMins: number }>}
 */
export async function fetchOsrmRoute(stops = []) {
  if (!stops || stops.length < 2) {
    return { coordinates: [], distanceKm: 0, durationMins: 0 };
  }

  // OSRM expects "longitude,latitude" separated by semicolons
  const coordString = stops
    .map((s) => `${s.longitude},${s.latitude}`)
    .join(";");

  const url = `${OSRM_BASE_URL}/route/v1/driving/${coordString}?overview=full&geometries=geojson`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`OSRM routing failed with status ${response.status}`);
  }

  const data = await response.json();
  if (data.code !== "Ok" || !data.routes?.length) {
    throw new Error(data.message || "No route found by OSRM.");
  }

  const route = data.routes[0];
  // Convert OSRM [lng, lat] to Leaflet [lat, lng]
  const coordinates = route.geometry.coordinates.map(([lng, lat]) => [
    lat,
    lng,
  ]);

  return {
    coordinates,
    distanceKm: Number((route.distance / 1000).toFixed(2)),
    durationMins: Math.round(route.duration / 60),
  };
}
