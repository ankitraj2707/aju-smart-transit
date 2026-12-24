import { useEffect, useState } from "react";
import api from "../../services/api";

export default function DriverHistoryPage() {
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    let isMounted = true;
    api.get("/driver/trips/history").then((res) => {
      if (isMounted) setTrips(res.data.data || []);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold drop-shadow-sm">Trip History</h1>
      <div className="overflow-x-auto rounded-2xl border border-slate-200/70 bg-white/65 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
        {trips.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-600 dark:text-white/75">
            No trips recorded yet.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/60 text-xs uppercase text-slate-600 dark:border-white/15 dark:text-white/70">
              <tr>
                <th className="px-5 py-3">Bus</th>
                <th className="px-5 py-3">Route</th>
                <th className="px-5 py-3">Started</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50 dark:divide-white/10">
              {trips.map((t) => (
                <tr key={t.id}>
                  <td className="px-5 py-3 font-medium">
                    {t.buses?.bus_number || "—"}
                  </td>
                  <td className="px-5 py-3">{t.routes?.route_code || "—"}</td>
                  <td className="px-5 py-3 text-xs">
                    {t.started_at
                      ? new Date(t.started_at).toLocaleString()
                      : "—"}
                  </td>
                  <td className="px-5 py-3 capitalize">{t.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
