import { useEffect, useState } from "react";
import { AlertTriangle, Bell, CheckCircle2, Send } from "lucide-react";
import api from "../../services/api";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    title: "",
    message: "",
    target_role: "all",
  });

  useEffect(() => {
    let isMounted = true;

    const loadAll = async () => {
      try {
        const [alertsRes, notifRes] = await Promise.all([
          api.get("/alerts/emergency"),
          api.get("/alerts/notifications"),
        ]);
        if (!isMounted) return;
        setAlerts(alertsRes.data.data || []);
        setNotifications(notifRes.data.data || []);
      } catch (err) {
        if (!isMounted) return;
        setError(err.response?.data?.message || "Failed to load alerts.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadAll();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleResolve = async (id) => {
    setError("");
    setSuccess("");
    try {
      await api.patch(`/alerts/emergency/${id}/resolve`);
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "resolved" } : a)),
      );
      setSuccess("Emergency alert marked as resolved.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not resolve alert.");
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSending(true);
    try {
      const res = await api.post("/alerts/notifications", form);
      setNotifications((prev) => [res.data.data, ...prev]);
      setForm({ title: "", message: "", target_role: "all" });
      setSuccess("Announcement broadcast sent!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send announcement.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold drop-shadow-sm">
          Emergency SOS & Broadcasts
        </h1>
        <p className="text-sm text-slate-700 dark:text-white/80">
          Monitor live SOS alerts and send instant transit announcements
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

      {/* Broadcast Form */}
      <form
        onSubmit={handleBroadcast}
        className="space-y-4 rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40"
      >
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-blue-500" />
          <h2 className="text-base font-semibold">Send Campus Announcement</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <input
            required
            placeholder="Title (e.g. Route 2 Delay)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60 md:col-span-2"
          />
          <select
            value={form.target_role}
            onChange={(e) => setForm({ ...form, target_role: e.target.value })}
            className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60"
          >
            <option value="all">All Users</option>
            <option value="student">Students Only</option>
            <option value="driver">Drivers Only</option>
          </select>
          <textarea
            required
            rows={2}
            placeholder="Write announcement message..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60 md:col-span-2"
          />
          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {sending ? "Sending..." : "Send Broadcast"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Emergency SOS Feed */}
        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-rose-500" />
            <h2 className="text-base font-semibold">Emergency SOS Alerts</h2>
          </div>

          {loading ? (
            <p className="text-sm text-slate-600 dark:text-white/70">
              Loading...
            </p>
          ) : alerts.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-white/70">
              No SOS alerts recorded.
            </p>
          ) : (
            <ul className="space-y-3">
              {alerts.map((a) => (
                <li
                  key={a.id}
                  className="rounded-xl border border-slate-200/60 bg-white/60 p-3.5 text-xs dark:border-white/15 dark:bg-slate-900/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {a.profiles?.full_name || "Unknown User"}{" "}
                        <span className="font-normal text-slate-500 dark:text-white/65">
                          ({a.alert_type})
                        </span>
                      </p>
                      <p className="mt-1 text-slate-700 dark:text-white/85">
                        {a.message}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-white/60">
                        {new Date(a.created_at).toLocaleString()}
                      </p>
                    </div>
                    {a.status === "active" ? (
                      <button
                        type="button"
                        onClick={() => handleResolve(a.id)}
                        className="shrink-0 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500"
                      >
                        Resolve
                      </button>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-600/20 px-2 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Resolved
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Sent Announcements */}
        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          <h2 className="mb-4 text-base font-semibold">Recent Announcements</h2>
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-white/70">
              No announcements sent yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className="rounded-xl border border-slate-200/60 bg-white/60 p-3.5 text-xs dark:border-white/15 dark:bg-slate-900/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{n.title}</p>
                    <span className="rounded-md bg-blue-600/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-blue-700 dark:text-blue-200">
                      {n.target_role}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-700 dark:text-white/85">
                    {n.message}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-white/60">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
