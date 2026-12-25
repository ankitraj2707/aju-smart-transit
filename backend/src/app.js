const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const adminUserRoutes = require("./routes/adminUserRoutes");
const adminRoutes = require("./routes/adminRoutes");
const studentRoutes = require("./routes/studentRoutes");
const driverRoutes = require("./routes/driverRoutes");
const trackingRoutes = require("./routes/trackingRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const alertRoutes = require("./routes/alertsRoutes");
const errorHandler = require("./middleware/errorMiddleware");

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

// Security headers & CORS
app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
    credentials: true,
  }),
);
app.use(morgan("dev"));
app.use(express.json());

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});
app.use("/api/", apiLimiter);

// Stricter limiter for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many auth attempts. Please wait a few minutes.",
  },
});

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "AJU Smart Transit API",
    status: "healthy",
  });
});

app.use("/api/v1/auth", authLimiter, authRoutes);
app.use("/api/v1/admin/users", adminUserRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/student", studentRoutes);
app.use("/api/v1/driver", driverRoutes);
app.use("/api/v1/tracking", trackingRoutes);
app.use("/api/v1/attendance", attendanceRoutes);
app.use("/api/v1/alerts", alertRoutes);
app.use(errorHandler);

module.exports = app;
