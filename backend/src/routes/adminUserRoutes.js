const express = require("express");
const {
  getPendingStudents,
  updateStudentApproval,
} = require("../controllers/adminUserController");
const {
  authenticate,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate, authorizeRoles("admin"));

router.get("/pending", getPendingStudents);
router.patch("/:id/approval", updateStudentApproval);

module.exports = router;
