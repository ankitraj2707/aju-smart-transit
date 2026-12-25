import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bus,
  Eye,
  EyeOff,
  IdCard,
  Lock,
  LogIn,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import api from "../services/api";
import BusSubmitButton from "../components/BusSubmitButton";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    enrollment_no: "",
    phone: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "enrollment_no") {
      // Auto-uppercase and enforce AJU/XXXXXX format (6 digits)
      let formatted = value.toUpperCase().replace(/[^A-Z0-9/]/g, "");
      if (formatted && !formatted.startsWith("AJU/")) {
        const digits = formatted.replace(/\D/g, "").slice(0, 6);
        formatted = digits ? `AJU/${digits}` : "";
      } else if (formatted.startsWith("AJU/")) {
        const digits = formatted.slice(4).replace(/\D/g, "").slice(0, 6);
        formatted = `AJU/${digits}`;
      }
      setForm((prev) => ({ ...prev, enrollment_no: formatted }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!/^AJU\/\d{6}$/.test(form.enrollment_no.trim())) {
      setError(
        "Enrollment ID must be in the format AJU/240790 (AJU/ followed by 6 digits).",
      );
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/register", {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        enrollment_no: form.enrollment_no.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });

      setSuccess("Registration successful! Redirecting to sign in...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Registration failed. Please check your details and try again.",
      );
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen w-full items-center justify-center bg-cover bg-center bg-no-repeat px-4 py-8 text-white"
      style={{ backgroundImage: "url('/campus-bg.png')" }}
    >
      {/* Dark navy gradient overlay */}
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-br from-slate-950/90 via-blue-950/75 to-slate-950/90 backdrop-blur-[2px]" />

      {/* Main Split Container */}
      <div className="relative z-10 grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/40 shadow-2xl backdrop-blur-xl lg:grid-cols-2">
        {/* Left Branding Panel */}
        <div className="hidden flex-col justify-between bg-gradient-to-b from-blue-950/80 via-slate-900/75 to-slate-950/90 p-10 lg:flex">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white p-1 shadow-lg">
              <img
                src="/aju-logo.png"
                alt="Arka Jain University"
                className="h-full w-full rounded-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                AJU SMART <span className="text-amber-300">TRANSIT</span>
              </h1>
              <p className="text-sm font-medium text-blue-100/90">
                Arka Jain University, Jamshedpur
              </p>
              <p className="text-xs text-slate-300/80">
                Campus Bus Tracking &amp; Boarding Pass
              </p>
            </div>
          </div>

          <div className="my-10 space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <div>
                <p className="text-sm font-semibold text-white">
                  Real-Time Route Visibility
                </p>
                <p className="text-xs text-slate-300/80">
                  See live bus locations, nearby stops, and estimated arrival
                  times from your phone.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <Bus className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
              <div>
                <p className="text-sm font-semibold text-white">
                  Instant Digital Bus Pass
                </p>
                <p className="text-xs text-slate-300/80">
                  Receive your unique daily QR pass immediately after account
                  approval.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-white">
                  Safe Campus Commute
                </p>
                <p className="text-xs text-slate-300/80">
                  Instant delay announcements and direct emergency alert
                  monitoring.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-5 text-center">
            <p className="text-sm font-semibold text-white">
              Arka Jain University, Jamshedpur
            </p>
            <p className="text-xs text-slate-300/75">
              Jharkhand &bull; NAAC Grade &lsquo;A&rsquo; Accredited
            </p>
          </div>
        </div>

        {/* Right Frosted Registration Form */}
        <div className="flex flex-col justify-center bg-slate-900/55 p-8 sm:p-10">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white p-0.5 shadow-md">
                <img
                  src="/aju-logo.png"
                  alt="AJU Logo"
                  className="h-full w-full rounded-full object-contain"
                />
              </div>
              <div className="h-8 w-px bg-white/25" />
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/30">
                <Bus className="h-6 w-6" />
              </div>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white">
              Student Registration
            </h2>
            <p className="mt-1 text-xs text-slate-300/85">
              AJU Smart Transit &bull; Secure Campus Portal
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-400/50 bg-rose-950/60 px-4 py-3 text-xs text-rose-100">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 rounded-xl border border-emerald-400/50 bg-emerald-950/60 px-4 py-3 text-xs text-emerald-100">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Full Name */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  name="full_name"
                  type="text"
                  required
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/55 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            </div>

            {/* University Email */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                University Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="e.g. student@arkajainuniversity.ac.in"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/55 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            </div>

            {/* Enrollment / University ID */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Enrollment / University ID
              </label>
              <div className="relative">
                <IdCard className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  name="enrollment_no"
                  type="text"
                  required
                  value={form.enrollment_no}
                  onChange={handleChange}
                  placeholder="e.g. AJU/240790"
                  maxLength={10}
                  pattern="^AJU\/\d{6}$"
                  title="Format: AJU/ followed by 6 digits (e.g. AJU/240790)"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/55 py-2.5 pl-10 pr-4 text-sm uppercase text-white placeholder-slate-400 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  name="phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/55 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-200">
                Password (min 8 chars)
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a strong password"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/55 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-400 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <BusSubmitButton
              loading={loading}
              label="Register"
              loadingLabel="Creating account..."
              icon={LogIn}
              className="mt-2"
            />
          </form>

          <p className="mt-5 text-center text-xs text-slate-300/85">
            Already registered?{" "}
            <Link
              to="/login"
              className="font-semibold text-blue-400 hover:text-blue-300 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
