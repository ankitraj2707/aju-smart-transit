import { useEffect, useState } from "react";
import { AlertTriangle, Wrench } from "lucide-react";
import api from "../../services/api";

export default function DriverAlertsPage() {
  const [busId, setBusId] = useState(null);
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("high");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isMounted = true;
    api.get("/driver/assignment").then((res) => {
      if (isMounted) setBusId(res.data.data?.driver?.assigned_bus_id || null);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleBreakdown = async (e) => {
    e.preventDefault();
    if (!busId) return;
    await api.post("/driver/report-breakdown", {
      bus_id: busId,
      description,
      severity,
    });
    setDescription("");
    setMessage("Breakdown report sent to the Transport Office.");
  };

  const handleSOS = async () => {
    await api.post("/driver/emergency", {
      message: "Driver triggered an emergency SOS alert.",
    });
    setMessage("Emergency SOS alert sent!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold drop-shadow-sm">Breakdown & SOS</h1>
        <button
          onClick={handleSOS}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-rose-600/30 hover:bg-rose-500"
        >
          <AlertTriangle className="h-4 w-4" /> Trigger Emergency SOS
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/50 p-3.5 text-sm text-emerald-100">
          {message}
        </div>
      )}

      <form
        onSubmit={handleBreakdown}
        className="space-y-3 rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40"
      >
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5 text-amber-500" />
          <h2 className="text-base font-semibold">Report Bus Breakdown</h2>
        </div>
        <select
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          className="w-full rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60"
        >
          <option value="low">Low — Minor Issue</option>
          <option value="medium">Medium — Needs Checkup</option>
          <option value="high">High — Bus Stopped / Breakdown</option>
        </select>
        <textarea
          required
          rows={3}
          placeholder="Describe the mechanical or breakdown issue..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60"
        />
        <button
          type="submit"
          disabled={!busId}
          className="rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-500 disabled:opacity-50"
        >
          Submit Breakdown Report
        </button>
      </form>
    </div>
  );
}
