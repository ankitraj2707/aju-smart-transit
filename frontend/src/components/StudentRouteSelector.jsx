import { useEffect, useState } from "react";
import { CheckCircle2, MapPin, Route } from "lucide-react";
import api from "../services/api";

export default function StudentRouteSelector({ currentRouteId, onRouteSaved }) {
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState(currentRouteId || "");
  const [pickupStopId, setPickupStopId] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    api
      .get("/student/routes")
      .then((res) => {
        if (!isMounted) return;
        const list = res.data.data || [];
        setRoutes(list);
        if (!selectedRouteId && list.length > 0) {
          setSelectedRouteId(currentRouteId || list[0].id);
        }
      })
      .catch(() => {
        if (isMounted) setError("Could not load available routes.");
      });

    return () => {
      isMounted = false;
    };
  }, [currentRouteId, selectedRouteId]);

  const activeRoute = routes.find((r) => r.id === selectedRouteId);
  const stops = activeRoute?.route_stops || [];

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedRouteId) return;

    setSaving(true);
    setError("");
    setMessage("");
    try {
      const res = await api.patch("/student/my-route", {
        route_id: selectedRouteId,
        pickup_stop_id: pickupStopId || null,
      });
      setMessage(res.data.message || "Your route has been saved.");
      if (onRouteSaved) onRouteSaved(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save your route.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-4 rounded-2xl border border-slate-200/70 bg-white/65 p-5 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40"
    >
      <div className="flex items-center gap-2.5">
        <div className="rounded-xl bg-blue-600/20 p-2 text-blue-600 dark:text-blue-400">
          <Route className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold">Select Your Bus Route</h2>
          <p className="text-xs text-slate-600 dark:text-white/70">
            Choose the route and optional pickup stop you travel on
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/50 bg-rose-950/60 p-3 text-xs text-rose-100">
          {error}
        </div>
      )}
      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-950/50 p-3 text-xs text-emerald-100">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-white/80">
            Route
          </label>
          <select
            required
            value={selectedRouteId}
            onChange={(e) => {
              setSelectedRouteId(e.target.value);
              setPickupStopId("");
              setMessage("");
            }}
            className="w-full rounded-xl border border-slate-300/70 bg-white/80 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/70"
          >
            {routes.length === 0 ? (
              <option value="">No routes available</option>
            ) : (
              routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.route_code} — {r.route_name} ({r.origin} → {r.destination})
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-white/80">
            Pickup Stop (Optional)
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={pickupStopId}
              onChange={(e) => setPickupStopId(e.target.value)}
              disabled={stops.length === 0}
              className="w-full rounded-xl border border-slate-300/70 bg-white/80 py-2 pl-9 pr-3 text-sm disabled:opacity-50 dark:border-white/20 dark:bg-slate-900/70"
            >
              <option value="">
                {stops.length === 0 ? "No stops listed" : "Select pickup stop"}
              </option>
              {stops.map((rs) => (
                <option key={rs.stops?.id} value={rs.stops?.id}>
                  Stop {rs.stop_order}: {rs.stops?.stop_name}
                  {rs.scheduled_time ? ` (${rs.scheduled_time})` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving || !selectedRouteId}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save My Route"}
      </button>
    </form>
  );
}
