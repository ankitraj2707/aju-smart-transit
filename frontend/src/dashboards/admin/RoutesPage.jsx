import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import api from "../../services/api";

export default function RoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [form, setForm] = useState({
    route_code: "",
    route_name: "",
    origin: "",
    destination: "Arka Jain University Campus",
  });

  const loadRoutes = () => {
    api.get("/admin/routes").then((res) => setRoutes(res.data.data || []));
  };

  useEffect(() => {
    loadRoutes();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post("/admin/routes", form);
    setForm({
      route_code: "",
      route_name: "",
      origin: "",
      destination: "Arka Jain University Campus",
    });
    loadRoutes();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Routes & Stops</h1>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-5"
      >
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
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" /> Add Route
        </button>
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
