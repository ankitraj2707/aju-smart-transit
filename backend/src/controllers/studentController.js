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
        pass_status,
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
          "id, license_number, availability_status, profiles ( full_name, phone )",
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
    const { category, subject, description } = req.body || {};
    if (!subject || !description) {
      return res.status(400).json({
        success: false,
        message: "Subject and description are required.",
      });
    }

    const { data, error } = await supabaseAdmin
      .from("complaints")
      .insert({
        student_id: req.profile.id,
        category: category || "general",
        subject: subject.trim(),
        description: description.trim(),
        status: "open",
      })
      .select("*")
      .single();

    if (error)
      return res.status(400).json({ success: false, message: error.message });
    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/student/emergency
const triggerEmergencyAlert = async (req, res, next) => {
  try {
    const { message, latitude, longitude } = req.body || {};

    const { data, error } = await supabaseAdmin
      .from("emergency_alerts")
      .insert({
        triggered_by: req.profile.id,
        alert_type: "student_sos",
        message: message?.trim() || "Student triggered an SOS emergency alert.",
        latitude: latitude ?? null,
        longitude: longitude ?? null,
        status: "active",
      })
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
  getMyTransport,
  getNotifications,
  getMyComplaints,
  createComplaint,
  triggerEmergencyAlert,
};
