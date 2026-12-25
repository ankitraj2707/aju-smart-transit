const { supabase, supabaseAdmin } = require("../config/supabase");

// POST /api/v1/auth/register
const register = async (req, res, next) => {
  try {
    const { full_name, email, enrollment_no, phone, password } = req.body;

    const { data: existingEnrollment } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("enrollment_no", enrollment_no)
      .maybeSingle();

    if (existingEnrollment) {
      return res.status(409).json({
        success: false,
        message: "This Enrollment ID is already registered.",
      });
    }

    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name,
          enrollment_no,
          phone,
          role: "student",
        },
      });

    if (authError) {
      return res.status(400).json({
        success: false,
        message: authError.message,
      });
    }

    const userId = authData.user.id;

    // Always create students as pending (is_approved: false)
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .upsert(
        {
          id: userId,
          full_name,
          email,
          enrollment_no,
          phone,
          role: "student",
          is_approved: false,
        },
        { onConflict: "id" },
      )
      .select("id, full_name, email, enrollment_no, phone, role, is_approved")
      .single();

    if (profileError) {
      return res.status(500).json({
        success: false,
        message: profileError.message,
      });
    }

    return res.status(201).json({
      success: true,
      message:
        "Registration submitted! Please wait for admin approval before signing in.",
      data: profile,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data?.session) {
      return res.status(401).json({
        success: false,
        message: error?.message || "Invalid email or password.",
      });
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .single();

    if (profileError || !profile) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    // Block unapproved students from logging in
    if (profile.role === "student" && profile.is_approved === false) {
      return res.status(403).json({
        success: false,
        message:
          "Your account is pending admin approval. Please wait for approval before signing in.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        token: data.session.access_token,
        user: data.user,
        profile,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/auth/me
const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: req.profile,
  });
};

module.exports = {
  register,
  login,
  getMe,
};
