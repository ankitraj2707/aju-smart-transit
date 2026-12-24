const { supabaseAdmin } = require("../config/supabase");

// Verify JWT from Authorization: Bearer <token>
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ success: false, message: "Authentication token missing." });
    }

    const token = authHeader.split(" ")[1];
    const { data: userData, error: userError } =
      await supabaseAdmin.auth.getUser(token);

    if (userError || !userData?.user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid or expired token." });
    }

    // Fetch authoritative profile from DB
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", userData.user.id)
      .single();

    if (profileError || !profile) {
      return res
        .status(403)
        .json({ success: false, message: "User profile not found." });
    }

    req.user = userData.user;
    req.profile = profile;
    next();
  } catch (err) {
    next(err);
  }
};

// Role-based access control middleware
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.profile || !allowedRoles.includes(req.profile.role)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: insufficient role permissions.",
      });
    }
    next();
  };
};

// Require approved account status (for students accessing transport features)
const requireApproved = (req, res, next) => {
  if (
    req.profile?.role === "student" &&
    req.profile.approval_status !== "approved"
  ) {
    return res.status(403).json({
      success: false,
      message: `Account approval status is "${req.profile.approval_status}". Admin approval required.`,
    });
  }
  next();
};

module.exports = { authenticate, authorizeRoles, requireApproved };
