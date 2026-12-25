const { supabaseAdmin } = require("../config/supabase");

// GET pending students
const getPendingStudents = async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .select(
        "id, full_name, email, enrollment_no, phone, role, is_approved, created_at",
      )
      .eq("role", "student")
      .eq("is_approved", false)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/admin/users/:id/approval (handles frontend approval/rejection payload)
const updateStudentApproval = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { is_approved, approved, status, action } = req.body || {};

    const isApproveAction =
      is_approved === true ||
      approved === true ||
      status === "approved" ||
      action === "approve";

    const isRejectAction =
      is_approved === false ||
      approved === false ||
      status === "rejected" ||
      action === "reject";

    if (isRejectAction) {
      await supabaseAdmin.auth.admin.deleteUser(id);
      await supabaseAdmin.from("profiles").delete().eq("id", id);

      return res.status(200).json({
        success: true,
        message: "Student registration rejected and removed.",
      });
    }

    if (isApproveAction || Object.keys(req.body || {}).length === 0) {
      const { data, error } = await supabaseAdmin
        .from("profiles")
        .update({ is_approved: true })
        .eq("id", id)
        .eq("role", "student")
        .select("id, full_name, email, enrollment_no, is_approved")
        .single();

      if (error) throw error;

      return res.status(200).json({
        success: true,
        message: "Student approved successfully.",
        data,
      });
    }

    return res.status(400).json({
      success: false,
      message: "Invalid approval payload.",
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/admin/users/:id/approve
const approveStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabaseAdmin
      .from("profiles")
      .update({ is_approved: true })
      .eq("id", id)
      .eq("role", "student")
      .select("id, full_name, email, enrollment_no, is_approved")
      .single();

    if (error) throw error;

    return res.status(200).json({
      success: true,
      message: "Student approved successfully.",
      data,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/v1/admin/users/:id/reject
const rejectStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    await supabaseAdmin.auth.admin.deleteUser(id);
    await supabaseAdmin.from("profiles").delete().eq("id", id);

    return res.status(200).json({
      success: true,
      message: "Student registration rejected and removed.",
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPendingStudents,
  updateStudentApproval,
  approveStudent,
  rejectStudent,
};
