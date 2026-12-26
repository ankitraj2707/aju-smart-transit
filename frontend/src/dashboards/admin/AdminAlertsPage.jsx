import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, MapPin, Phone } from "lucide-react";
import api from "../../services/api";

export default function AdminAlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [resolvingId, setResolvingId] = useState(null);

  const refreshAlerts = async () => {
    try {
      const res = await api.get("/admin/emergency-alerts");
      setAlerts(res.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load emergency alerts.",
      );
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchAlerts = async () => {
      try {
        const res = await api.get("/admin/emergency-alerts");
        if (!isMounted) return;
        setAlerts(res.data.data || []);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err.response?.data?.message || "Failed to load emergency alerts.",
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchAlerts();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleResolve = async (id) => {
    setResolvingId(id);
    setError("");
    try {
      await api.patch(`/admin/emergency-alerts/${id}/resolve`);
      await refreshAlerts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resolve alert.");
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold drop-shadow-sm">
          Emergency Alerts (SOS)
        </h1>
        <p className="text-sm text-slate-700 dark:text-white/80">
          Real-time SOS, breakdown, and accident alerts from students and
          drivers
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/50 bg-rose-950/60 p-3.5 text-sm text-rose-100 backdrop-blur-md">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-slate-700 dark:text-white/85">
          Loading SOS alerts...
        </div>
      ) : alerts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-10 text-center text-sm backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          No emergency alerts triggered.
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((a) => (
            <div
              key={a.id}
              className={`rounded-2xl border p-5 shadow-lg backdrop-blur-md ${
                a.status === "active"
                  ? "border-rose-500/50 bg-rose-950/30 dark:bg-rose-950/40"
                  : "border-slate-200/70 bg-white/65 dark:border-white/20 dark:bg-slate-900/40"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`rounded-xl p-2.5 text-white ${
                      a.status === "active"
                        ? "bg-rose-600 animate-pulse"
                        : "bg-slate-500"
                    }`}
                  >
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold uppercase">
                        {a.alert_type} Alert
                      </h2>
                      <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium capitalize">
                        {a.profiles?.role || "user"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-white/75">
                      {a.profiles?.full_name || "Unknown"} (
                      {a.profiles?.email || "—"})
                      {a.buses?.bus_number
                        ? ` • Bus: ${a.buses.bus_number}`
                        : ""}{" "}
                      • {new Date(a.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                {a.status === "active" ? (
                  <button
                    disabled={resolvingId === a.id}
                    onClick={() => handleResolve(a.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Resolve Alert
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/20 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Resolved
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm">{a.message}</p>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-white/80">
                {a.profiles?.phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> {a.profiles.phone}
                  </span>
                )}
                {a.latitude != null && a.longitude != null && (
                  <a
                    href={`https://www.google.com/maps?q=${a.latitude},${a.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    View Location ({Number(a.latitude).toFixed(5)},{" "}
                    {Number(a.longitude).toFixed(5)})
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
