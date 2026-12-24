import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bus, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const ROLES = [
  { id: "student", label: "Student" },
  { id: "driver", label: "Driver" },
  { id: "admin", label: "Admin" },
  { id: "dispatcher", label: "Dispatcher" },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const profile = await login(email, password);
      const role = profile?.role || "student";

      if (role === "admin" || role === "dispatcher") {
        navigate("/admin");
      } else {
        navigate(`/${role}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen items-center justify-center bg-cover bg-center bg-no-repeat px-4 py-8 text-white"
      style={{ backgroundImage: "url('/campus-bg.png')" }}
    >
      {/* Very light overlay so the campus stays bright and visible */}
      <div className="absolute inset-0 bg-slate-900/15" />

      {/* High-transparency Frosted Glass Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/30 bg-slate-900/35 p-7 shadow-2xl backdrop-blur-md sm:p-8">
        {/* Arka Jain University Logo */}
        <div className="mb-4 flex justify-center">
          <div className="rounded-xl bg-white/95 px-4 py-2 shadow-sm">
            <img
              src="/aju-logo.png"
              alt="Arka Jain University"
              className="h-10 w-auto object-contain"
            />
          </div>
        </div>

        {/* Brand Title */}
        <div className="flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/30">
            <Bus className="h-5 w-5 text-white" />
          </div>
          <div className="text-left">
            <h1 className="text-lg font-bold tracking-tight text-white drop-shadow-sm">
              AJU SMART TRANSIT
            </h1>
            <p className="text-[11px] font-medium tracking-wide text-white/90 drop-shadow-sm">
              ARKA JAIN UNIVERSITY, JAMSHEDPUR
            </p>
          </div>
        </div>

        <p className="mt-3 text-center text-xs text-white/90 drop-shadow-sm">
          University Transport Management Portal
        </p>

        {/* Role Selector Tabs */}
        <div className="mt-5 grid grid-cols-4 rounded-xl border border-white/25 bg-slate-900/25 p-1 backdrop-blur-sm">
          {ROLES.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => setSelectedRole(role.id)}
              className={`rounded-lg py-1.5 text-xs font-medium transition ${
                selectedRole === role.id
                  ? "bg-white/25 text-white shadow-sm"
                  : "text-white/80 hover:text-white"
              }`}
            >
              {role.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-400/50 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-100 backdrop-blur-sm">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white drop-shadow-sm">
              University Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/80" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@arkajainuniversity.ac.in"
                className="w-full rounded-xl border border-white/30 bg-slate-900/25 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-white/70 outline-none backdrop-blur-sm transition focus:border-blue-400 focus:bg-slate-900/35 focus:ring-2 focus:ring-blue-400/30"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-white drop-shadow-sm">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/80" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/30 bg-slate-900/25 py-2.5 pl-10 pr-10 text-sm text-white placeholder-white/70 outline-none backdrop-blur-sm transition focus:border-blue-400 focus:bg-slate-900/35 focus:ring-2 focus:ring-blue-400/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/80 transition hover:text-white"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <div className="mt-1.5 text-right">
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-blue-300 drop-shadow-sm hover:text-blue-200 hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Bus className="h-4 w-4" />
            )}
            Sign In
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-white/90 drop-shadow-sm">
          New student?{" "}
          <Link
            to="/register"
            className="font-semibold text-blue-300 hover:underline"
          >
            Create an account
          </Link>
        </p>

        <p className="mt-4 border-t border-white/20 pt-4 text-center text-[11px] text-white/80 drop-shadow-sm">
          Secure Authentication · Powered by AJU Transport Office
        </p>
      </div>
    </div>
  );
}
