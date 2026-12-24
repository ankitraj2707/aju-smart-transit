const { supabaseAdmin } = require("../config/supabase");
const { updateApprovalSchema } = require("../validators/authValidator");

// GET /api/v1/admin/users/pending
const getPendingStudents = async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .select(
        "id, full_name, email, phone, university_id, role, approval_status, created_at",
      )
      .eq("role", "student")
      .eq("approval_status", "pending")
      .order("created_at", { ascending: false });

    if (error)
      return res.status(500).json({ success: false, message: error.message });

    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/admin/users/:id/approval
const updateStudentApproval = async (req, res, next) => {
  try {
    const { error: validationError, value } = updateApprovalSchema.validate(
      req.body,
    );
    if (validationError) {
      return res
        .status(400)
        .json({ success: false, message: validationError.details[0].message });
    }

    const { id } = req.params;
    const { status } = value;

    const { data: updated, error } = await supabaseAdmin
      .from("profiles")
      .update({ approval_status: status })
      .eq("id", id)
      .eq("role", "student")
      .select("id, full_name, email, role, approval_status")
      .single();

    if (error || !updated) {
      return res
        .status(404)
        .json({ success: false, message: "Student profile not found." });
    }

    // Write audit log
    await supabaseAdmin.from("audit_logs").insert({
      actor_id: req.profile.id,
      action: `STUDENT_${status.toUpperCase()}`,
      target_table: "profiles",
      target_id: id,
      details: { email: updated.email },
    });

    // Notify student
    await supabaseAdmin.from("notifications").insert({
      user_id: id,
      title: status === "approved" ? "Account Approved" : "Account Rejected",
      body:
        status === "approved"
          ? "Your AJU Smart Transit account has been approved. You can now access transport features."
          : "Your registration request was rejected. Please contact the transport office.",
      type: "approval",
    });

    return res.status(200).json({
      success: true,
      message: `Student account ${status}.`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getPendingStudents, updateStudentApproval };
