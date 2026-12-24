const { supabase, supabaseAdmin } = require("../config/supabase");
const {
  registerStudentSchema,
  loginSchema,
} = require("../validators/authValidator");

const isEmailDomainAllowed = (email) => {
  const rawList = process.env.ALLOWED_EMAIL_DOMAINS || "";
  const allowedDomains = rawList
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);

  // If allowlist is empty, allow any valid email format during setup
  if (allowedDomains.length === 0) return true;

  const domain = email.split("@")[1]?.toLowerCase();
  return allowedDomains.includes(domain);
};

// POST /api/v1/auth/register
const registerStudent = async (req, res, next) => {
  try {
    const { error: validationError, value } = registerStudentSchema.validate(
      req.body,
    );
    if (validationError) {
      return res
        .status(400)
        .json({ success: false, message: validationError.details[0].message });
    }

    const { full_name, email, password, university_id, phone } = value;

    if (!isEmailDomainAllowed(email)) {
      return res.status(400).json({
        success: false,
        message: "Email domain is not in the authorized university allowlist.",
      });
    }

    // 1. Register user via Supabase Auth (triggers email verification if enabled)
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name },
      },
    });

    if (authError) {
      return res
        .status(400)
        .json({ success: false, message: authError.message });
    }

    if (!authData.user) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Registration could not be completed.",
        });
    }

    // 2. Force role='student' and approval_status='pending'
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .insert({
        id: authData.user.id,
        full_name,
        email,
        university_id: university_id || null,
        phone: phone || null,
        role: "student",
        approval_status: "pending",
      })
      .select("id, full_name, email, role, approval_status, university_id")
      .single();

    if (profileError) {
      return res
        .status(500)
        .json({ success: false, message: profileError.message });
    }

    return res.status(201).json({
      success: true,
      message:
        "Registration successful. Please verify your email and wait for admin approval.",
      data: { profile },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/auth/login
const login = async (req, res, next) => {
  try {
    const { error: validationError, value } = loginSchema.validate(req.body);
    if (validationError) {
      return res
        .status(400)
        .json({ success: false, message: validationError.details[0].message });
    }

    const { email, password } = value;
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (authError || !authData.session) {
      return res
        .status(401)
        .json({
          success: false,
          message: authError?.message || "Invalid credentials.",
        });
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select(
        "id, full_name, email, phone, role, approval_status, university_id",
      )
      .eq("id", authData.user.id)
      .single();

    if (profileError || !profile) {
      return res
        .status(403)
        .json({ success: false, message: "User profile not found." });
    }

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        access_token: authData.session.access_token,
        refresh_token: authData.session.refresh_token,
        expires_at: authData.session.expires_at,
        profile,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/auth/me
const getCurrentUser = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: { profile: req.profile },
  });
};

module.exports = { registerStudent, login, getCurrentUser };
