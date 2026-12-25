const { supabaseAdmin } = require("../config/supabase");

// GET /api/v1/alerts/emergency  (Admin / Dispatcher)
const getEmergencyAlerts = async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("emergency_alerts")
      .select(
        `
        id,
        alert_type,
        message,
        latitude,
        longitude,
        status,
        created_at,
        resolved_at,
        profiles:triggered_by ( id, full_name, email, phone, role )
      `,
      )
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/alerts/emergency/:id/resolve  (Admin / Dispatcher)
const resolveEmergencyAlert = async (req, res, next) => {
  try {
    const alertId = req.params.id;
    const { data, error } = await supabaseAdmin
      .from("emergency_alerts")
      .update({
        status: "resolved",
        resolved_at: new Date().toISOString(),
      })
      .eq("id", alertId)
      .select("*")
      .single();

    if (error || !data) {
      return res
        .status(404)
        .json({ success: false, message: "Alert not found." });
    }

    const io = req.app.get("io");
    if (io) {
      io.emit("alert:resolved", { id: data.id });
    }

    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/alerts/notifications  (All authenticated roles)
const getNotifications = async (req, res, next) => {
  try {
    const role = req.profile.role || "student";

    let query = supabaseAdmin
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(30);

    if (role !== "admin" && role !== "dispatcher") {
      query = query.in("target_role", ["all", role]);
    }

    const { data, error } = await query;
    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/alerts/notifications  (Admin / Dispatcher broadcast)
const createNotification = async (req, res, next) => {
  try {
    const { title, message, target_role = "all" } = req.body || {};
    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required.",
      });
    }

    const { data, error } = await supabaseAdmin
      .from("notifications")
      .insert({
        title: title.trim(),
        message: message.trim(),
        target_role,
        created_by: req.profile.id,
      })
      .select("*")
      .single();

    if (error) {
      return res.status(400).json({ success: false, message: error.message });
    }

    const io = req.app.get("io");
    if (io) {
      io.emit("notification:new", data);
    }

    return res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getEmergencyAlerts,
  resolveEmergencyAlert,
  getNotifications,
  createNotification,
};
