const { supabaseAdmin } = require("../config/supabase");

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token missing.",
      });
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({
        success: false,
        message: error?.message || "Invalid or expired token.",
      });
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .single();

    if (profileError || !profile) {
      return res.status(401).json({
        success: false,
        message: "User profile not found.",
      });
    }

    req.user = data.user;
    req.profile = profile;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Authentication failed.",
    });
  }
};

const authorize =
  (...allowedRoles) =>
  (req, res, next) => {
    const userRole = String(req.profile?.role || "").toLowerCase();
    const allowed = allowedRoles.map((r) => String(r).toLowerCase());

    if (!allowed.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    next();
  };

module.exports = {
  authenticate,
  authorize,
  authorizeRoles: authorize,
};
