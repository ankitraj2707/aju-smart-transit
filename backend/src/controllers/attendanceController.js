const crypto = require("crypto");
const { supabaseAdmin } = require("../config/supabase");

const QR_SECRET =
  process.env.QR_PASS_SECRET ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  "aju-smart-transit-qr-secret";

const signPassPayload = (studentId) => {
  const issuedDate = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const raw = `${studentId}|${issuedDate}`;
  const sig = crypto
    .createHmac("sha256", QR_SECRET)
    .update(raw)
    .digest("hex")
    .slice(0, 16);
  return `AJU-PASS:${studentId}:${issuedDate}:${sig}`;
};

const verifyPassToken = (token) => {
  if (!token || typeof token !== "string" || !token.startsWith("AJU-PASS:")) {
    return { valid: false, message: "Invalid QR code format." };
  }
  const parts = token.trim().split(":");
  if (parts.length !== 4) {
    return { valid: false, message: "Malformed QR pass." };
  }

  const [, studentId, issuedDate, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", QR_SECRET)
    .update(`${studentId}|${issuedDate}`)
    .digest("hex")
    .slice(0, 16);

  if (sig !== expectedSig) {
    return { valid: false, message: "QR pass signature verification failed." };
  }

  return { valid: true, studentId, issuedDate };
};

// GET /api/v1/attendance/my-pass  (Student)
const getMyQRPass = async (req, res, next) => {
  try {
    const studentId = req.profile.id;
    const qrToken = signPassPayload(studentId);

    // Fetch recent boardings for this student
    const { data: recentBoardings } = await supabaseAdmin
      .from("bus_attendance")
      .select("id, scanned_at, boarding_status, buses(bus_number)")
      .eq("student_id", studentId)
      .order("scanned_at", { ascending: false })
      .limit(10);

    return res.status(200).json({
      success: true,
      data: {
        qrToken,
        validFor: new Date().toISOString().slice(0, 10),
        student: {
          id: req.profile.id,
          full_name: req.profile.full_name,
          email: req.profile.email,
        },
        recentBoardings: recentBoardings || [],
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/attendance/scan  (Driver / Admin)
const scanQRPass = async (req, res, next) => {
  try {
    const { qr_token, trip_id, bus_id } = req.body || {};

    const verification = verifyPassToken(qr_token);
    if (!verification.valid) {
      return res
        .status(400)
        .json({ success: false, message: verification.message });
    }

    const { studentId } = verification;

    // Fetch student profile
    const { data: student, error: sErr } = await supabaseAdmin
      .from("profiles")
      .select("id, full_name, email, phone, approval_status")
      .eq("id", studentId)
      .maybeSingle();

    if (sErr || !student) {
      return res
        .status(404)
        .json({ success: false, message: "Student profile not found." });
    }

    // Look up driver record using profile_id
    const { data: driver } = await supabaseAdmin
      .from("drivers")
      .select("id, assigned_bus_id")
      .eq("profile_id", req.profile.id)
      .maybeSingle();

    const resolvedBusId = bus_id || driver?.assigned_bus_id || null;

    // Prevent duplicate scan on the same active trip
    if (trip_id) {
      const { data: existing } = await supabaseAdmin
        .from("bus_attendance")
        .select("id, scanned_at")
        .eq("student_id", studentId)
        .eq("trip_id", trip_id)
        .maybeSingle();

      if (existing) {
        return res.status(409).json({
          success: false,
          message: `${student.full_name || "Student"} already boarded on this trip.`,
        });
      }
    }

    const { data: record, error: insErr } = await supabaseAdmin
      .from("bus_attendance")
      .insert({
        student_id: studentId,
        bus_id: resolvedBusId,
        trip_id: trip_id || null,
        driver_id: driver?.id || null,
        boarding_status: "boarded",
      })
      .select("*")
      .single();

    if (insErr) {
      return res.status(400).json({ success: false, message: insErr.message });
    }

    return res.status(201).json({
      success: true,
      message: `${student.full_name || "Student"} marked boarded!`,
      data: {
        ...record,
        student,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/attendance/history  (Driver / Admin)
const getAttendanceHistory = async (req, res, next) => {
  try {
    const { trip_id } = req.query;

    let query = supabaseAdmin
      .from("bus_attendance")
      .select(
        "id, scanned_at, boarding_status, bus_id, trip_id, profiles:student_id(full_name, email), buses(bus_number)",
      )
      .order("scanned_at", { ascending: false })
      .limit(50);

    if (trip_id) {
      query = query.eq("trip_id", trip_id);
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

module.exports = {
  getMyQRPass,
  scanQRPass,
  getAttendanceHistory,
};
