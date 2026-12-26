const { supabaseAdmin } = require("../config/supabase");

// GET /api/v1/driver/assignment
const getDriverAssignment = async (req, res, next) => {
  try {
    const userId = req.profile.id;

    const { data: driver, error: dErr } = await supabaseAdmin
      .from("drivers")
      .select(
        `
        *,
        buses ( * )
      `,
      )
      .eq("profile_id", userId)
      .maybeSingle();

    if (dErr) {
      console.error("getDriverAssignment error:", dErr);
      return res.status(500).json({ success: false, message: dErr.message });
    }

    let activeTrip = null;
    if (driver?.id) {
      const { data: trip } = await supabaseAdmin
        .from("trips")
        .select("*, routes(id, route_code, route_name, origin, destination)")
        .eq("driver_id", driver.id)
        .eq("status", "active")
        .order("started_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      activeTrip = trip || null;
    }

    const { data: routes } = await supabaseAdmin
      .from("routes")
      .select(
        "id, route_code, route_name, origin, destination, route_stops(stop_order, scheduled_time, stops(id, stop_name, latitude, longitude))",
      )
      .order("route_code", { ascending: true });

    return res.status(200).json({
      success: true,
      data: {
        profile: req.profile,
        driver: driver || null,
        activeTrip,
        routes: routes || [],
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/driver/trips/start
const startTrip = async (req, res, next) => {
  try {
    const userId = req.profile.id;
    const { route_id } = req.body || {};

    const { data: driver } = await supabaseAdmin
      .from("drivers")
      .select("id, assigned_bus_id")
      .eq("profile_id", userId)
      .maybeSingle();

    if (!driver || !driver.assigned_bus_id) {
      return res.status(400).json({
        success: false,
        message: "No bus is assigned to your driver profile yet.",
      });
    }

    // Prevent multiple simultaneous active trips for the same driver
    const { data: existing } = await supabaseAdmin
      .from("trips")
      .select("id")
      .eq("driver_id", driver.id)
      .eq("status", "active")
      .maybeSingle();

    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          "You already have an active trip. End it before starting a new one.",
      });
    }

    const { data: trip, error } = await supabaseAdmin
      .from("trips")
      .insert({
        bus_id: driver.assigned_bus_id,
        driver_id: driver.id,
        route_id: route_id || null,
        status: "active",
        started_at: new Date().toISOString(),
      })
      .select("*")
      .single();

    if (error) {
      console.error("startTrip error:", error);
      return res.status(400).json({ success: false, message: error.message });
    }

    await supabaseAdmin
      .from("buses")
      .update({ status: "active" })
      .eq("id", driver.assigned_bus_id);

    return res.status(201).json({ success: true, data: trip });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/driver/trips/:id/end
const endTrip = async (req, res, next) => {
  try {
    const tripId = req.params.id;
    const { data: trip, error } = await supabaseAdmin
      .from("trips")
      .update({
        status: "completed",
        ended_at: new Date().toISOString(),
      })
      .eq("id", tripId)
      .select("*")
      .single();

    if (error || !trip) {
      return res
        .status(404)
        .json({ success: false, message: "Active trip not found." });
    }

    return res.status(200).json({ success: true, data: trip });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/driver/location
const recordLocation = async (req, res, next) => {
  try {
    const {
      bus_id,
      trip_id,
      latitude,
      longitude,
      speed,
      heading,
      accuracy,
      timestamp,
      gps_source = "browser",
    } = req.body || {};

    if (!bus_id || latitude == null || longitude == null) {
      return res.status(400).json({
        success: false,
        message: "bus_id, latitude, and longitude are required.",
      });
    }

    const lat = Number(latitude);
    const lng = Number(longitude);
    if (
      Number.isNaN(lat) ||
      lat < -90 ||
      lat > 90 ||
      Number.isNaN(lng) ||
      lng < -180 ||
      lng > 180
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid GPS coordinates." });
    }

    const record = {
      bus_id,
      trip_id: trip_id || null,
      latitude: lat,
      longitude: lng,
      speed: speed != null ? Number(speed) : 0,
      heading: heading != null ? Number(heading) : null,
      accuracy: accuracy != null ? Number(accuracy) : null,
      recorded_at: timestamp || new Date().toISOString(),
      gps_source,
    };

    const { data, error } = await supabaseAdmin
      .from("bus_locations")
      .insert(record)
      .select("*")
      .single();

    if (error) {
      console.error("recordLocation error:", error);
      return res.status(400).json({ success: false, message: error.message });
    }

    // Broadcast live location over Socket.IO to Admin & Student maps
    const io = req.app.get("io");
    if (io) {
      io.emit("bus:location_update", {
        bus_id: data.bus_id,
        trip_id: data.trip_id,
        latitude: data.latitude,
        longitude: data.longitude,
        speed: data.speed,
        heading: data.heading,
        accuracy: data.accuracy,
        timestamp: data.recorded_at,
        gps_source: data.gps_source,
      });
    }

    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/driver/trips/history
const getTripHistory = async (req, res, next) => {
  try {
    const { data: driver } = await supabaseAdmin
      .from("drivers")
      .select("id")
      .eq("profile_id", req.profile.id)
      .maybeSingle();

    if (!driver) return res.status(200).json({ success: true, data: [] });

    const { data, error } = await supabaseAdmin
      .from("trips")
      .select("*, buses(bus_number), routes(route_code, route_name)")
      .eq("driver_id", driver.id)
      .order("started_at", { ascending: false })
      .limit(30);

    if (error)
      return res.status(500).json({ success: false, message: error.message });
    return res.status(200).json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/driver/report-breakdown
const reportBreakdown = async (req, res, next) => {
  try {
    const { bus_id, description, severity = "high" } = req.body || {};
    if (!bus_id || !description) {
      return res.status(400).json({
        success: false,
        message: "bus_id and description are required.",
      });
    }

    const issueText = `[${String(severity).toUpperCase()}] ${description.trim()}`;

    const { data, error } = await supabaseAdmin
      .from("maintenance")
      .insert({
        bus_id,
        issue_description: issueText,
        service_date: new Date().toISOString().slice(0, 10),
        cost: 0,
        status: "reported",
      })
      .select("*")
      .single();

    if (error) {
      console.error("reportBreakdown error:", error);
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/driver/emergency
const triggerDriverSOS = async (req, res, next) => {
  try {
    const { bus_id, trip_id, message, latitude, longitude } = req.body || {};

    const { data, error } = await supabaseAdmin
      .from("emergency_alerts")
      .insert({
        triggered_by: req.profile.id,
        bus_id: bus_id || null,
        trip_id: trip_id || null,
        alert_type: "sos",
        message: message?.trim() || "Driver triggered an emergency SOS alert.",
        latitude: latitude ?? null,
        longitude: longitude ?? null,
        status: "active",
      })
      .select("*")
      .single();

    if (error) {
      console.error("triggerDriverSOS error:", error);
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDriverAssignment,
  startTrip,
  endTrip,
  recordLocation,
  getTripHistory,
  reportBreakdown,
  triggerDriverSOS,
};
