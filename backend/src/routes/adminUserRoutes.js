const express = require("express");
const {
  authenticate,
  authorizeRoles,
} = require("../middleware/authMiddleware");
const {
  getPendingStudents,
  updateStudentApproval,
  approveStudent,
  rejectStudent,
} = require("../controllers/adminUserController");

const router = express.Router();

// Protect all admin user routes
router.use(authenticate, authorizeRoles("admin"));

// GET /api/v1/admin/users/pending
router.get("/pending", getPendingStudents);

// PATCH /api/v1/admin/users/:id/approval
router.patch("/:id/approval", updateStudentApproval);

// PATCH /api/v1/admin/users/:id/approve
router.patch("/:id/approve", approveStudent);

// DELETE /api/v1/admin/users/:id/reject
router.delete("/:id/reject", rejectStudent);

module.exports = router;
