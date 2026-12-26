const { supabaseAdmin } = require("../config/supabase");
const {
  createBusSchema,
  updateBusSchema,
  createRouteSchema,
  createStopSchema,
} = require("../validators/adminValidator");

// GET /api/v1/admin/overview
const getOverviewStats = async (_req, res, next) => {
  try {
    const [
      busesRes,
      driversRes,
      studentsRes,
      pendingRes,
      tripsRes,
      alertsRes,
      maintenanceRes,
      routesRes,
    ] = await Promise.all([
      supabaseAdmin.from("buses").select("id, status, capacity"),
      supabaseAdmin
        .from("drivers")
        .select("id", { count: "exact", head: true }),
      supabaseAdmin
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "student"),
      supabaseAdmin
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "student")
        .eq("approval_status", "pending"),
      supabaseAdmin.from("trips").select("id, status"),
      supabaseAdmin
        .from("emergency_alerts")
        .select("id", { count: "exact", head: true })
        .eq("status", "active"),
      supabaseAdmin.from("maintenance").select("cost, service_date"),
      supabaseAdmin.from("routes").select("id, route_code, route_name"),
    ]);

    const buses = busesRes.data || [];
    const trips = tripsRes.data || [];
    const maintenanceRows = maintenanceRes.data || [];

    // Monthly maintenance expenses aggregation
    const monthlyExpensesMap = {};
    for (const row of maintenanceRows) {
      if (!row.service_date) continue;
      const month = row.service_date.slice(0, 7); // YYYY-MM
      monthlyExpensesMap[month] =
        (monthlyExpensesMap[month] || 0) + Number(row.cost || 0);
    }
    const monthlyMaintenance = Object.entries(monthlyExpensesMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, total]) => ({ month, total }));

    return res.status(200).json({
      success: true,
      data: {
        totalBuses: buses.length,
        activeBuses: buses.filter((b) => b.status === "active").length,
        inactiveBuses: buses.filter((b) => b.status !== "active").length,
        totalDrivers: driversRes.count || 0,
        totalStudents: studentsRes.count || 0,
        pendingRegistrations: pendingRes.count || 0,
        activeTrips: trips.filter((t) => t.status === "active").length,
        completedTrips: trips.filter((t) => t.status === "completed").length,
        emergencyAlerts: alertsRes.count || 0,
        maintenanceRequests: maintenanceRows.length,
        totalRoutes: (routesRes.data || []).length,
        monthlyMaintenance,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/admin/buses
const getBuses = async (_req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("buses")
      .select("*")
      .order("created_at", { ascending: false });

    if (error)
      return res.status(500).json({ success: false, message: error.message });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/admin/buses
const createBus = async (req, res, next) => {
  try {
    const { error: vErr, value } = createBusSchema.validate(req.body || {});
    if (vErr)
      return res
        .status(400)
        .json({ success: false, message: vErr.details[0].message });

    const { data, error } = await supabaseAdmin
      .from("buses")
      .insert(value)
      .select("*")
      .single();
    if (error)
      return res.status(400).json({ success: false, message: error.message });

    await supabaseAdmin.from("audit_logs").insert({
      actor_id: req.profile.id,
      action: "BUS_CREATED",
      target_table: "buses",
      target_id: data.id,
      details: { bus_number: data.bus_number },
    });

    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/admin/buses/:id
const updateBus = async (req, res, next) => {
  try {
    const { error: vErr, value } = updateBusSchema.validate(req.body || {});
    if (vErr)
      return res
        .status(400)
        .json({ success: false, message: vErr.details[0].message });

    const { data, error } = await supabaseAdmin
      .from("buses")
      .update(value)
      .eq("id", req.params.id)
      .select("*")
      .single();

    if (error || !data)
      return res
        .status(404)
        .json({ success: false, message: "Bus not found." });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/admin/routes
const getRoutes = async (_req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("routes")
      .select("*, route_stops(stop_order, scheduled_time, stops(*))")
      .order("route_code", { ascending: true });

    if (error)
      return res.status(500).json({ success: false, message: error.message });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/admin/routes
const createRoute = async (req, res, next) => {
  try {
    const { error: vErr, value } = createRouteSchema.validate(req.body || {});
    if (vErr)
      return res
        .status(400)
        .json({ success: false, message: vErr.details[0].message });

    // Strip optional map picker coords if public.routes doesn't have those columns yet
    const {
      origin_lat: _originLat,
      origin_lng: _originLng,
      destination_lat: _destLat,
      destination_lng: _destLng,
      ...routePayload
    } = value;

    const { data, error } = await supabaseAdmin
      .from("routes")
      .insert(routePayload)
      .select("*")
      .single();
    if (error)
      return res.status(400).json({ success: false, message: error.message });
    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/admin/stops
const getStops = async (_req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("stops")
      .select("*")
      .order("stop_name", { ascending: true });

    if (error)
      return res.status(500).json({ success: false, message: error.message });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/admin/stops
const createStop = async (req, res, next) => {
  try {
    const { error: vErr, value } = createStopSchema.validate(req.body || {});
    if (vErr)
      return res
        .status(400)
        .json({ success: false, message: vErr.details[0].message });

    const { data, error } = await supabaseAdmin
      .from("stops")
      .insert(value)
      .select("*")
      .single();
    if (error)
      return res.status(400).json({ success: false, message: error.message });
    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getOverviewStats,
  getBuses,
  createBus,
  updateBus,
  getRoutes,
  createRoute,
  getStops,
  createStop,
};
