const { supabaseAdmin } = require("../config/supabase");

// GET /api/v1/admin/drivers
const listDrivers = async (req, res, next) => {
  try {
    const [driversRes, busesRes, routesRes] = await Promise.all([
      supabaseAdmin
        .from("drivers")
        .select(
          `
          id,
          profile_id,
          license_number,
          license_expiry,
          assigned_bus_id,
          assigned_route_id,
          created_at,
          profiles:profile_id ( id, full_name, email, phone, approval_status ),
          buses:assigned_bus_id ( id, bus_number, registration_number ),
          routes:assigned_route_id ( id, route_code, route_name )
        `,
        )
        .order("created_at", { ascending: false }),
      supabaseAdmin
        .from("buses")
        .select("id, bus_number, registration_number, status")
        .order("bus_number", { ascending: true }),
      supabaseAdmin
        .from("routes")
        .select("id, route_code, route_name")
        .order("route_code", { ascending: true }),
    ]);

    if (driversRes.error) {
      return res
        .status(500)
        .json({ success: false, message: driversRes.error.message });
    }

    return res.status(200).json({
      success: true,
      data: {
        drivers: driversRes.data || [],
        buses: busesRes.data || [],
        routes: routesRes.data || [],
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/admin/drivers
const createDriver = async (req, res, next) => {
  try {
    const {
      full_name,
      phone,
      password,
      license_number,
      license_expiry,
      assigned_bus_id,
      assigned_route_id,
    } = req.body || {};

    if (!full_name || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, mobile number, and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
    }

    // Auto-generate an internal login email from the mobile number for Supabase Auth
    const generatedEmail = `driver.${cleanPhone}@arkajainuniversity.ac.in`;

    // 1. Create Supabase Auth user (auto-confirmed so driver can log in immediately)
    const { data: authData, error: authErr } =
      await supabaseAdmin.auth.admin.createUser({
        email: generatedEmail,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: full_name.trim(),
          phone: phone.trim(),
          role: "driver",
        },
      });

    if (authErr || !authData?.user) {
      return res.status(400).json({
        success: false,
        message: authErr?.message || "Failed to create driver login account.",
      });
    }

    const profileId = authData.user.id;

    // 2. Upsert into public.profiles
    const { error: profErr } = await supabaseAdmin.from("profiles").upsert({
      id: profileId,
      email: generatedEmail,
      full_name: full_name.trim(),
      phone: phone.trim(),
      role: "driver",
      approval_status: "approved",
    });

    if (profErr) {
      return res.status(400).json({ success: false, message: profErr.message });
    }

    // 3. Insert into public.drivers (using profile_id & license_expiry)
    const { data: driver, error: drvErr } = await supabaseAdmin
      .from("drivers")
      .insert({
        profile_id: profileId,
        license_number:
          license_number?.trim() || `AJU-DRV-${cleanPhone.slice(-4)}`,
        license_expiry: license_expiry || "2030-12-31",
        assigned_bus_id: assigned_bus_id || null,
        assigned_route_id: assigned_route_id || null,
      })
      .select(
        `
        id,
        profile_id,
        license_number,
        license_expiry,
        assigned_bus_id,
        assigned_route_id,
        profiles:profile_id ( id, full_name, email, phone, approval_status ),
        buses:assigned_bus_id ( id, bus_number, registration_number ),
        routes:assigned_route_id ( id, route_code, route_name )
      `,
      )
      .single();

    if (drvErr) {
      return res.status(400).json({ success: false, message: drvErr.message });
    }

    return res.status(201).json({
      success: true,
      data: driver,
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/admin/drivers/:id/assign
const assignDriverResources = async (req, res, next) => {
  try {
    const driverId = req.params.id;
    const { assigned_bus_id, assigned_route_id } = req.body || {};

    const { data, error } = await supabaseAdmin
      .from("drivers")
      .update({
        assigned_bus_id: assigned_bus_id || null,
        assigned_route_id: assigned_route_id || null,
      })
      .eq("id", driverId)
      .select(
        `
        id,
        profile_id,
        license_number,
        license_expiry,
        assigned_bus_id,
        assigned_route_id,
        profiles:profile_id ( id, full_name, email, phone, approval_status ),
        buses:assigned_bus_id ( id, bus_number, registration_number ),
        routes:assigned_route_id ( id, route_code, route_name )
      `,
      )
      .single();

    if (error) {
      return res.status(400).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listDrivers,
  createDriver,
  assignDriverResources,
};
