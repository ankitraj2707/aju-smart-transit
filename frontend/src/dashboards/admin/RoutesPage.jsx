import { useCallback, useEffect, useState } from "react";
import { MapPin, Plus } from "lucide-react";
import api from "../../services/api";
import RouteOriginDestinationPicker from "../../components/RouteOriginDestinationPicker";

const INITIAL_FORM = {
  route_code: "",
  route_name: "",
  origin: "",
  destination: "",
  origin_lat: null,
  origin_lng: null,
  destination_lat: null,
  destination_lng: null,
};

export default function RoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [showMapPicker, setShowMapPicker] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadRoutes = () => {
    api.get("/admin/routes").then((res) => setRoutes(res.data.data || []));
  };

  useEffect(() => {
    loadRoutes();
  }, []);

  const handlePointsChange = useCallback(({ origin, destination }) => {
    setForm((prev) => ({
      ...prev,
      origin: origin ? origin.name : "",
      destination: destination ? destination.name : "",
      origin_lat: origin?.lat ?? null,
      origin_lng: origin?.lng ?? null,
      destination_lat: destination?.lat ?? null,
      destination_lng: destination?.lng ?? null,
    }));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await api.post("/admin/routes", form);
      setForm(INITIAL_FORM);
      loadRoutes();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Could not create route. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Routes &amp; Stops</h1>
        <button
          type="button"
          onClick={() => setShowMapPicker((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <MapPin className="h-4 w-4 text-blue-500" />
          {showMapPicker ? "Hide Map Picker" : "Pick on Google Maps"}
        </button>
      </div>

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        {error && (
          <div className="rounded-xl border border-rose-400/50 bg-rose-950/20 px-4 py-2.5 text-xs text-rose-600 dark:bg-rose-950/60 dark:text-rose-200">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            placeholder="Code (e.g. R-01)"
            required
            value={form.route_code}
            onChange={(e) => setForm({ ...form, route_code: e.target.value })}
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <input
            placeholder="Route Name"
            required
            value={form.route_name}
            onChange={(e) => setForm({ ...form, route_name: e.target.value })}
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <input
            placeholder="Origin"
            required
            value={form.origin}
            onChange={(e) => setForm({ ...form, origin: e.target.value })}
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <input
            placeholder="Destination"
            required
            value={form.destination}
            onChange={(e) => setForm({ ...form, destination: e.target.value })}
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {submitting ? "Adding..." : "Add Route"}
          </button>
        </div>

        {/* Interactive Google Maps Origin & Destination Picker */}
        {showMapPicker && (
          <div className="pt-2">
            <RouteOriginDestinationPicker
              onChange={handlePointsChange}
              height="400px"
            />
          </div>
        )}
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {routes.map((route) => (
          <div
            key={route.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-blue-600/15 px-2.5 py-1 text-xs font-bold text-blue-500">
                {route.route_code}
              </span>
              <span className="text-xs text-slate-500">
                {route.route_stops?.length || 0} stops
              </span>
            </div>
            <h3 className="mt-3 text-base font-semibold">{route.route_name}</h3>
            <p className="text-xs text-slate-500">
              {route.origin} → {route.destination}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
