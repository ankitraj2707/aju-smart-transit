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

const allowedOrigins = (
  process.env.CLIENT_ORIGINS ||
  "http://localhost:5173,https://aju-smart-transit.vercel.app"
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(morgan("dev"));
app.use(express.json());

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api/", apiLimiter);

// Authentication rate limiter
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

// Health check
app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "AJU Smart Transit API",
    status: "healthy",
  });
});

// API routes
app.use("/api/v1/auth", authLimiter, authRoutes);
app.use("/api/v1/admin/users", adminUserRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/student", studentRoutes);
app.use("/api/v1/driver", driverRoutes);
app.use("/api/v1/tracking", trackingRoutes);
app.use("/api/v1/attendance", attendanceRoutes);
app.use("/api/v1/alerts", alertRoutes);

// Error handler
app.use(errorHandler);

module.exports = app;
