import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import api from "../../services/api";

export default function BusesPage() {
  const [buses, setBuses] = useState([]);
  const [form, setForm] = useState({
    bus_number: "",
    registration_number: "",
    model: "",
    capacity: 40,
    status: "active",
  });
  const [error, setError] = useState("");

  const loadBuses = () => {
    api.get("/admin/buses").then((res) => setBuses(res.data.data || []));
  };

  useEffect(() => {
    loadBuses();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/admin/buses", {
        ...form,
        capacity: Number(form.capacity),
      });
      setForm({
        bus_number: "",
        registration_number: "",
        model: "",
        capacity: 40,
        status: "active",
      });
      loadBuses();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add bus.");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Bus Management</h1>

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-6"
      >
        <input
          placeholder="Bus # (e.g. AJU-01)"
          required
          value={form.bus_number}
          onChange={(e) => setForm({ ...form, bus_number: e.target.value })}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
        />
        <input
          placeholder="Reg. Number"
          required
          value={form.registration_number}
          onChange={(e) =>
            setForm({ ...form, registration_number: e.target.value })
          }
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
        />
        <input
          placeholder="Model (optional)"
          value={form.model}
          onChange={(e) => setForm({ ...form, model: e.target.value })}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
        />
        <input
          type="number"
          min="10"
          max="100"
          required
          value={form.capacity}
          onChange={(e) => setForm({ ...form, capacity: e.target.value })}
          className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
        />
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="maintenance">Maintenance</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" /> Add Bus
        </button>
        {error && (
          <p className="col-span-full text-xs text-rose-500">{error}</p>
        )}
      </form>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950/50">
            <tr>
              <th className="px-5 py-3">Bus #</th>
              <th className="px-5 py-3">Registration</th>
              <th className="px-5 py-3">Model</th>
              <th className="px-5 py-3">Capacity</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {buses.map((bus) => (
              <tr key={bus.id}>
                <td className="px-5 py-3 font-semibold">{bus.bus_number}</td>
                <td className="px-5 py-3">{bus.registration_number}</td>
                <td className="px-5 py-3 text-slate-500">{bus.model || "—"}</td>
                <td className="px-5 py-3">{bus.capacity}</td>
                <td className="px-5 py-3 capitalize">{bus.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
