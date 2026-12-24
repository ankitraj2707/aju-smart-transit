import { useEffect, useState } from "react";
import { Eye, EyeOff, Plus, Save, UserPlus } from "lucide-react";
import api from "../../services/api";

export default function DriversPage() {
  const [drivers, setDrivers] = useState([]);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    password: "",
    license_number: "",
    license_expiry: "2030-12-31",
    assigned_bus_id: "",
    assigned_route_id: "",
  });

  useEffect(() => {
    let isMounted = true;

    const fetchDrivers = async () => {
      try {
        const res = await api.get("/admin/drivers");
        if (!isMounted) return;
        setDrivers(res.data.data.drivers || []);
        setBuses(res.data.data.buses || []);
        setRoutes(res.data.data.routes || []);
      } catch (err) {
        if (!isMounted) return;
        setError(err.response?.data?.message || "Failed to load drivers.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDrivers();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const res = await api.post("/admin/drivers", form);
      const created = res.data.data;
      setDrivers((prev) => [created, ...prev]);
      setForm({
        full_name: "",
        phone: "",
        password: "",
        license_number: "",
        license_expiry: "2030-12-31",
        assigned_bus_id: "",
        assigned_route_id: "",
      });
      setSuccess(
        `Driver created! Login ID: ${created.profiles?.email || "generated from mobile number"}`,
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not create driver.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFieldChange = (driverId, field, value) => {
    setDrivers((prev) =>
      prev.map((d) => (d.id === driverId ? { ...d, [field]: value } : d)),
    );
  };

  const handleSaveAssignment = async (driver) => {
    setError("");
    setSuccess("");
    setSavingId(driver.id);
    try {
      const res = await api.patch(`/admin/drivers/${driver.id}/assign`, {
        assigned_bus_id: driver.assigned_bus_id || null,
        assigned_route_id: driver.assigned_route_id || null,
      });
      setDrivers((prev) =>
        prev.map((d) => (d.id === driver.id ? res.data.data : d)),
      );
      setSuccess(
        `Updated assignment for ${driver.profiles?.full_name || "driver"}.`,
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update assignment.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold drop-shadow-sm">
          Drivers & Assignments
        </h1>
        <p className="text-sm text-slate-700 dark:text-white/80">
          Create driver logins and assign buses & routes
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/50 bg-rose-950/60 p-3.5 text-sm text-rose-100 backdrop-blur-md">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/50 p-3.5 text-sm text-emerald-100 backdrop-blur-md">
          {success}
        </div>
      )}

      {/* Create Driver Form */}
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-blue-500" />
          <h2 className="text-base font-semibold">Add New Driver</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <input
            required
            placeholder="Full Name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60"
          />
          <input
            required
            placeholder="Mobile Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60"
          />

          <div className="relative">
            <input
              required
              type={showPassword ? "text" : "password"}
              placeholder="Login Password (min 6 chars)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 pr-10 text-sm dark:border-white/20 dark:bg-slate-900/60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 dark:text-white/70 dark:hover:text-white"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          <input
            placeholder="License Number"
            value={form.license_number}
            onChange={(e) =>
              setForm({ ...form, license_number: e.target.value })
            }
            className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60"
          />
          <input
            type="date"
            value={form.license_expiry}
            onChange={(e) =>
              setForm({ ...form, license_expiry: e.target.value })
            }
            className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60"
          />

          <select
            value={form.assigned_bus_id}
            onChange={(e) =>
              setForm({ ...form, assigned_bus_id: e.target.value })
            }
            className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60"
          >
            <option value="">Assign Bus (Optional)</option>
            {buses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.bus_number} — {b.registration_number}
              </option>
            ))}
          </select>

          <select
            value={form.assigned_route_id}
            onChange={(e) =>
              setForm({ ...form, assigned_route_id: e.target.value })
            }
            className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60"
          >
            <option value="">Assign Route (Optional)</option>
            {routes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.route_code} — {r.route_name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60 md:col-span-2"
          >
            <Plus className="h-4 w-4" />
            {submitting ? "Creating..." : "Create Driver"}
          </button>
        </div>
      </form>

      {/* Drivers Assignment Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/70 bg-white/65 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
        {loading ? (
          <p className="p-8 text-center text-sm text-slate-600 dark:text-white/75">
            Loading drivers...
          </p>
        ) : drivers.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-600 dark:text-white/75">
            No drivers added yet.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/60 text-xs uppercase text-slate-600 dark:border-white/15 dark:text-white/70">
              <tr>
                <th className="px-4 py-3">Driver</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">Assigned Bus</th>
                <th className="px-4 py-3">Assigned Route</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50 dark:divide-white/10">
              {drivers.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">
                      {d.profiles?.full_name || "Driver"}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-white/65">
                      {d.profiles?.email}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {d.profiles?.phone || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={d.assigned_bus_id || ""}
                      onChange={(e) =>
                        handleFieldChange(
                          d.id,
                          "assigned_bus_id",
                          e.target.value,
                        )
                      }
                      className="rounded-lg border border-slate-300/70 bg-white/80 px-2.5 py-1.5 text-xs dark:border-white/20 dark:bg-slate-900/70"
                    >
                      <option value="">Unassigned</option>
                      {buses.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.bus_number}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={d.assigned_route_id || ""}
                      onChange={(e) =>
                        handleFieldChange(
                          d.id,
                          "assigned_route_id",
                          e.target.value,
                        )
                      }
                      className="rounded-lg border border-slate-300/70 bg-white/80 px-2.5 py-1.5 text-xs dark:border-white/20 dark:bg-slate-900/70"
                    >
                      <option value="">Unassigned</option>
                      {routes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.route_code} — {r.route_name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSaveAssignment(d)}
                      disabled={savingId === d.id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingId === d.id ? "Saving..." : "Save"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
