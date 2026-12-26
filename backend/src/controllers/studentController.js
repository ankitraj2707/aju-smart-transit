const { supabaseAdmin } = require("../config/supabase");

// GET /api/v1/student/my-transport
const getMyTransport = async (req, res, next) => {
  try {
    const userId = req.profile.id;

    // Fetch student's assigned bus, route, and stops
    const { data: assignment, error } = await supabaseAdmin
      .from("student_transport")
      .select(
        `
        id,
        pickup_stop_id,
        drop_stop_id,
        is_active,
        buses ( id, bus_number, registration_number, model, capacity, status ),
        routes (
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
        )
      `,
      )
      .eq("student_id", userId)
      .maybeSingle();

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    let driver = null;
    if (assignment?.buses?.id) {
      const { data: driverData } = await supabaseAdmin
        .from("drivers")
        .select(
          "id, license_number, is_available, profiles ( full_name, phone )",
        )
        .eq("assigned_bus_id", assignment.buses.id)
        .maybeSingle();

      driver = driverData || null;
    }

    return res.status(200).json({
      success: true,
      data: {
        profile: req.profile,
        assignment: assignment || null,
        driver,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/student/routes
const getAvailableRoutes = async (_req, res, next) => {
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

// PATCH /api/v1/student/my-route
const selectMyRoute = async (req, res, next) => {
  try {
    const userId = req.profile.id;
    const {
      route_id,
      pickup_stop_id = null,
      drop_stop_id = null,
    } = req.body || {};

    if (!route_id) {
      return res.status(400).json({
        success: false,
        message: "route_id is required.",
      });
    }

    // Confirm the selected route exists
    const { data: route, error: routeErr } = await supabaseAdmin
      .from("routes")
      .select("id, route_code, route_name")
      .eq("id", route_id)
      .maybeSingle();

    if (routeErr || !route) {
      return res.status(404).json({
        success: false,
        message: "Selected route not found.",
      });
    }

    // Check if the student already has a student_transport record
    const { data: existing } = await supabaseAdmin
      .from("student_transport")
      .select("id, bus_id")
      .eq("student_id", userId)
      .maybeSingle();

    let result;
    if (existing) {
      result = await supabaseAdmin
        .from("student_transport")
        .update({
          route_id,
          pickup_stop_id,
          drop_stop_id,
          is_active: true,
        })
        .eq("id", existing.id)
        .select("*")
        .single();
    } else {
      result = await supabaseAdmin
        .from("student_transport")
        .insert({
          student_id: userId,
          route_id,
          pickup_stop_id,
          drop_stop_id,
          is_active: true,
        })
        .select("*")
        .single();
    }

    if (result.error) {
      console.error("selectMyRoute error:", result.error);
      return res.status(400).json({
        success: false,
        message: result.error.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Route updated to ${route.route_code} — ${route.route_name}.`,
      data: result.data,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/student/notifications
const getNotifications = async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("notifications")
      .select("*")
      .or(`user_id.eq.${req.profile.id},user_id.is.null`)
      .order("created_at", { ascending: false })
      .limit(30);

    if (error)
      return res.status(500).json({ success: false, message: error.message });
    return res.status(200).json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/student/complaints
const getMyComplaints = async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("complaints")
      .select("*")
      .eq("student_id", req.profile.id)
      .order("created_at", { ascending: false });

    if (error)
      return res.status(500).json({ success: false, message: error.message });
    return res.status(200).json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/student/complaints
const createComplaint = async (req, res, next) => {
  try {
    const { category, bus_id, subject, description } = req.body || {};
    if (!subject || !description) {
      return res.status(400).json({
        success: false,
        message: "Subject and description are required.",
      });
    }

    const formattedSubject = category
      ? `[${String(category).toUpperCase()}] ${subject.trim()}`
      : subject.trim();

    const { data, error } = await supabaseAdmin
      .from("complaints")
      .insert({
        student_id: req.profile.id,
        bus_id: bus_id || null,
        subject: formattedSubject,
        description: description.trim(),
        status: "open",
      })
      .select("*")
      .single();

    if (error) {
      console.error("createComplaint error:", error);
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/student/emergency
const triggerEmergencyAlert = async (req, res, next) => {
  try {
    const { bus_id, trip_id, message, latitude, longitude } = req.body || {};

    const { data, error } = await supabaseAdmin
      .from("emergency_alerts")
      .insert({
        triggered_by: req.profile.id,
        bus_id: bus_id || null,
        trip_id: trip_id || null,
        alert_type: "sos",
        message: message?.trim() || "Student triggered an SOS emergency alert.",
        latitude: latitude ?? null,
        longitude: longitude ?? null,
        status: "active",
      })
      .select("*")
      .single();

    if (error) {
      console.error("triggerEmergencyAlert error:", error);
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMyTransport,
  getAvailableRoutes,
  selectMyRoute,
  getNotifications,
  getMyComplaints,
  createComplaint,
  triggerEmergencyAlert,
};
