import { useEffect, useState } from "react";
import { AlertTriangle, Bell } from "lucide-react";
import api from "../../services/api";

export default function StudentNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [sosSent, setSosSent] = useState(false);

  useEffect(() => {
    let isMounted = true;
    api.get("/student/notifications").then((res) => {
      if (isMounted) setNotifications(res.data.data || []);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSOS = async () => {
    await api.post("/student/emergency", {
      message: "Emergency assistance requested by student.",
    });
    setSosSent(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold drop-shadow-sm">
          Notifications & SOS
        </h1>
        <button
          onClick={handleSOS}
          disabled={sosSent}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-rose-600/30 hover:bg-rose-500 disabled:opacity-60"
        >
          <AlertTriangle className="h-4 w-4" />
          {sosSent ? "SOS Alert Sent" : "Trigger SOS Alert"}
        </button>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <p className="rounded-2xl border border-slate-200/70 bg-white/65 p-8 text-center text-sm text-slate-600 backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40 dark:text-white/75">
            No notifications right now.
          </p>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className="flex items-start gap-3 rounded-2xl border border-slate-200/70 bg-white/65 p-4 backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40"
            >
              <Bell className="mt-0.5 h-4 w-4 text-blue-500" />
              <div>
                <p className="text-sm font-semibold">
                  {n.title || "Transport Alert"}
                </p>
                <p className="text-xs text-slate-600 dark:text-white/75">
                  {n.message}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
