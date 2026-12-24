const { supabaseAdmin } = require("../config/supabase");

// Haversine fallback (km) if OSRM is unreachable
const haversineKm = (lat1, lon1, lat2, lon2) => {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// GET /api/v1/tracking/latest-locations
const getLatestLocations = async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("bus_locations")
      .select("*")
      .order("recorded_at", { ascending: false })
      .limit(200);

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    // Deduplicate to keep only the latest point per bus_id
    const latestByBus = new Map();
    for (const row of data || []) {
      if (row.bus_id && !latestByBus.has(row.bus_id)) {
        latestByBus.set(row.bus_id, row);
      }
    }

    return res.status(200).json({
      success: true,
      data: Array.from(latestByBus.values()),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/tracking/routes
const getRoutesWithStops = async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("routes")
      .select(
        `
        id,
        route_code,
        route_name,
        origin,
        destination,
        route_stops (
          stop_order,
          scheduled_time,
          stops ( id, stop_name, latitude, longitude, landmark )
        )
      `,
      )
      .order("route_code", { ascending: true });

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    const formatted = (data || []).map((route) => ({
      ...route,
      route_stops: [...(route.route_stops || [])].sort(
        (a, b) => (a.stop_order || 0) - (b.stop_order || 0),
      ),
    }));

    return res.status(200).json({ success: true, data: formatted });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/tracking/eta?fromLat=...&fromLng=...&toLat=...&toLng=...
const getETA = async (req, res, next) => {
  try {
    const fromLat = Number(req.query.fromLat);
    const fromLng = Number(req.query.fromLng);
    const toLat = Number(req.query.toLat);
    const toLng = Number(req.query.toLng);

    if ([fromLat, fromLng, toLat, toLng].some((v) => Number.isNaN(v))) {
      return res.status(400).json({
        success: false,
        message:
          "Valid fromLat, fromLng, toLat, and toLng query params are required.",
      });
    }

    // Free public OSRM API (note: OSRM expects longitude,latitude order)
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=false`;

    try {
      const response = await fetch(osrmUrl);
      if (response.ok) {
        const json = await response.json();
        const route = json?.routes?.[0];
        if (route) {
          return res.status(200).json({
            success: true,
            data: {
              source: "osrm",
              distanceKm: Number((route.distance / 1000).toFixed(2)),
              etaMinutes: Math.max(1, Math.round(route.duration / 60)),
            },
          });
        }
      }
    } catch {
      // Fallback below if OSRM is unavailable
    }

    // Fallback: Haversine straight-line estimate assuming 25 km/h average city speed
    const distanceKm = haversineKm(fromLat, fromLng, toLat, toLng);
    const etaMinutes = Math.max(1, Math.round((distanceKm / 25) * 60));

    return res.status(200).json({
      success: true,
      data: {
        source: "estimate",
        distanceKm: Number(distanceKm.toFixed(2)),
        etaMinutes,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getLatestLocations,
  getRoutesWithStops,
  getETA,
};
