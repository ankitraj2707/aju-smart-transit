const express = require("express");
const { register, login, getMe } = require("../controllers/authController");
const {
  registerSchema,
  loginSchema,
  validate,
} = require("../validators/authValidator");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();

// POST /api/v1/auth/register
router.post("/register", validate(registerSchema), register);

// POST /api/v1/auth/login
router.post("/login", validate(loginSchema), login);

// GET /api/v1/auth/me
router.get("/me", authenticate, getMe);

module.exports = router;
