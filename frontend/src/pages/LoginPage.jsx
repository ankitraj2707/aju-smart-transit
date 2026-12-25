import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bus,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogIn,
  Mail,
  MapPin,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import BusSubmitButton from "../components/BusSubmitButton";

const ROLES = [
  {
    id: "student",
    label: "Student",
    icon: GraduationCap,
    inputLabel: "University Email",
    placeholder: "e.g. student@arkajainuniversity.ac.in",
    buttonLabel: "Sign In as Student",
    activeClass: "bg-blue-600 text-white shadow-lg shadow-blue-600/30",
  },
  {
    id: "driver",
    label: "Driver",
    icon: Bus,
    inputLabel: "Driver Email / ID",
    placeholder: "e.g. driver@aju-transit.local",
    buttonLabel: "Sign In as Driver",
    activeClass: "bg-emerald-600 text-white shadow-lg shadow-emerald-600/30",
  },
  {
    id: "admin",
    label: "Admin",
    icon: UserCog,
    inputLabel: "Admin Email",
    placeholder: "e.g. admin@arkajainuniversity.ac.in",
    buttonLabel: "Sign In as Admin",
    activeClass: "bg-amber-600 text-white shadow-lg shadow-amber-600/30",
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const activeRole = ROLES.find((r) => r.id === selectedRole) || ROLES[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await login(email.trim(), password);

      // Handle any return shape from AuthContext ({ profile }, { user }, or profile directly)
      const profile = result?.profile || result?.data?.profile || result;
      const role = String(profile?.role || selectedRole).toLowerCase();

      // Brief pause so the user always sees the bus drive across the button
      await new Promise((resolve) => setTimeout(resolve, 900));

      if (role === "admin" || role === "dispatcher") {
        navigate("/admin", { replace: true });
      } else if (role === "driver") {
        navigate("/driver", { replace: true });
      } else {
        navigate("/student", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Invalid email or password. Please try again.",
      );
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen w-full items-center justify-center bg-cover bg-center bg-no-repeat px-4 py-8 text-white"
      style={{ backgroundImage: "url('/campus-bg.png')" }}
    >
      {/* Dark navy gradient overlay for crisp glass contrast */}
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
                Campus Bus Tracking &amp; Digital Boarding Pass
              </p>
            </div>
          </div>

          {/* Feature Highlights */}
          <div className="my-10 space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <div>
                <p className="text-sm font-semibold text-white">
                  Live Google Maps Tracking
                </p>
                <p className="text-xs text-slate-300/80">
                  Track university buses, routes, stops, and real-time ETAs
                  across Jamshedpur.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <Bus className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
              <div>
                <p className="text-sm font-semibold text-white">
                  QR Boarding Attendance
                </p>
                <p className="text-xs text-slate-300/80">
                  Instant daily digital bus passes scanned directly by assigned
                  drivers.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-white">
                  Role-Based Secure Access
                </p>
                <p className="text-xs text-slate-300/80">
                  Dedicated portals for Students, Drivers, and Campus
                  Dispatchers.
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

        {/* Right Frosted Login Form */}
        <div className="flex flex-col justify-center bg-slate-900/55 p-8 sm:p-10">
          {/* Logo & Header */}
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
              Welcome Back
            </h2>
            <p className="mt-1 text-xs text-slate-300/85">
              Select your portal to sign in
            </p>
          </div>

          {/* Separate Role Buttons */}
          <div className="mb-5 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-slate-950/60 p-1.5">
            {ROLES.map((role) => {
              const Icon = role.icon;
              const isActive = selectedRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => {
                    setSelectedRole(role.id);
                    setError("");
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? role.activeClass
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{role.label}</span>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-400/50 bg-rose-950/60 px-4 py-3 text-xs text-rose-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                {activeRole.inputLabel}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={activeRole.placeholder}
                  className="w-full rounded-xl border border-white/15 bg-slate-950/55 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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
              label={activeRole.buttonLabel}
              loadingLabel="Signing in..."
              icon={LogIn}
              className="mt-2"
            />
          </form>

          {selectedRole === "student" && (
            <p className="mt-6 text-center text-xs text-slate-300/85">
              New student?{" "}
              <Link
                to="/register"
                className="font-semibold text-blue-400 hover:text-blue-300 hover:underline"
              >
                Create an account
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
