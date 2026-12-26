const { supabaseAdmin } = require("../config/supabase");

// GET /api/v1/admin/complaints
const listComplaints = async (_req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("complaints")
      .select(
        `
        id,
        student_id,
        bus_id,
        subject,
        description,
        status,
        admin_response,
        created_at,
        updated_at,
        profiles:student_id ( full_name, email, phone ),
        buses ( bus_number, registration_number )
      `,
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("listComplaints error:", error);
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/admin/complaints/:id
const updateComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, admin_response } = req.body || {};

    const payload = {};
    if (status) payload.status = status; // e.g. 'open', 'in_progress', 'resolved'
    if (admin_response !== undefined) payload.admin_response = admin_response;

    const { data, error } = await supabaseAdmin
      .from("complaints")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      return res.status(400).json({
        success: false,
        message: error?.message || "Complaint not found.",
      });
    }

    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/admin/emergency-alerts
const listEmergencyAlerts = async (_req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("emergency_alerts")
      .select(
        `
        id,
        triggered_by,
        bus_id,
        trip_id,
        alert_type,
        message,
        latitude,
        longitude,
        status,
        created_at,
        resolved_at,
        profiles:triggered_by ( full_name, email, phone, role ),
        buses ( bus_number, registration_number )
      `,
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("listEmergencyAlerts error:", error);
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/admin/emergency-alerts/:id/resolve
const resolveEmergencyAlert = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabaseAdmin
      .from("emergency_alerts")
      .update({
        status: "resolved",
        resolved_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      return res.status(400).json({
        success: false,
        message: error?.message || "Alert not found.",
      });
    }

    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listComplaints,
  updateComplaint,
  listEmergencyAlerts,
  resolveEmergencyAlert,
};
