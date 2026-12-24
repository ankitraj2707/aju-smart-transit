import { useState } from "react";
import { Link } from "react-router-dom";
import { Bus, CheckCircle2, Loader2 } from "lucide-react";
import api from "../services/api";

export default function RegisterPage() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    university_id: "",
    phone: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/auth/register", form);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-500" />
          <h2 className="text-xl font-bold">Registration Submitted</h2>
          <p className="mt-2 text-sm text-slate-400">
            Please verify your email and wait for transport admin approval
            before accessing live bus tracking.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
            <Bus className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold">Student Registration</h1>
            <p className="text-xs text-slate-400">AJU Smart Transit</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-2.5 text-sm text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {[
            {
              key: "full_name",
              label: "Full Name",
              type: "text",
              required: true,
            },
            {
              key: "email",
              label: "University Email",
              type: "email",
              required: true,
            },
            {
              key: "university_id",
              label: "Enrollment / University ID",
              type: "text",
            },
            { key: "phone", label: "Phone Number", type: "tel" },
            {
              key: "password",
              label: "Password (min 8 chars)",
              type: "password",
              required: true,
            },
          ].map((field) => (
            <div key={field.key}>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {field.label}
              </label>
              <input
                type={field.type}
                required={field.required}
                value={form[field.key]}
                onChange={(e) =>
                  setForm({ ...form, [field.key]: e.target.value })
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Register
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          Already registered?{" "}
          <Link
            to="/login"
            className="font-semibold text-blue-400 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
