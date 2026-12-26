import { useEffect, useState } from "react";
import { MessageSquareWarning, CheckCircle2, Clock, Send } from "lucide-react";
import api from "../../services/api";

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [responses, setResponses] = useState({});
  const [savingId, setSavingId] = useState(null);

  const refreshComplaints = async () => {
    try {
      const res = await api.get("/admin/complaints");
      setComplaints(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load complaints.");
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchComplaints = async () => {
      try {
        const res = await api.get("/admin/complaints");
        if (!isMounted) return;
        setComplaints(res.data.data || []);
      } catch (err) {
        if (!isMounted) return;
        setError(err.response?.data?.message || "Failed to load complaints.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchComplaints();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleUpdate = async (id, status) => {
    setSavingId(id);
    setError("");
    try {
      await api.patch(`/admin/complaints/${id}`, {
        status,
        admin_response: responses[id] ?? undefined,
      });
      await refreshComplaints();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update complaint.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold drop-shadow-sm">
          Student Complaints
        </h1>
        <p className="text-sm text-slate-700 dark:text-white/80">
          Review, respond to, and resolve student transport complaints
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/50 bg-rose-950/60 p-3.5 text-sm text-rose-100 backdrop-blur-md">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-slate-700 dark:text-white/85">
          Loading complaints...
        </div>
      ) : complaints.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-10 text-center text-sm backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          No complaints submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-200/70 bg-white/65 p-5 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-amber-600/20 p-2.5 text-amber-500">
                    <MessageSquareWarning className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold">{c.subject}</h2>
                    <p className="text-xs text-slate-600 dark:text-white/70">
                      {c.profiles?.full_name || "Student"} (
                      {c.profiles?.email || "—"})
                      {c.buses?.bus_number
                        ? ` • Bus: ${c.buses.bus_number}`
                        : ""}{" "}
                      • {new Date(c.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    c.status === "resolved"
                      ? "bg-emerald-600/20 text-emerald-700 dark:text-emerald-300"
                      : "bg-amber-600/20 text-amber-700 dark:text-amber-300"
                  }`}
                >
                  {c.status === "resolved" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" />
                  )}
                  {c.status}
                </span>
              </div>

              <p className="mt-3 text-sm text-slate-800 dark:text-white/90">
                {c.description}
              </p>

              {c.admin_response && (
                <div className="mt-3 rounded-xl bg-blue-600/10 p-3 text-xs text-blue-900 dark:text-blue-200">
                  <strong>Admin Response:</strong> {c.admin_response}
                </div>
              )}

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  placeholder="Write a response to the student..."
                  value={responses[c.id] ?? c.admin_response ?? ""}
                  onChange={(e) =>
                    setResponses((prev) => ({
                      ...prev,
                      [c.id]: e.target.value,
                    }))
                  }
                  className="flex-1 rounded-xl border border-slate-300/70 bg-white/80 px-3 py-2 text-xs dark:border-white/20 dark:bg-slate-950/60"
                />
                <button
                  disabled={savingId === c.id}
                  onClick={() => handleUpdate(c.id, "in_progress")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  Reply
                </button>
                {c.status !== "resolved" && (
                  <button
                    disabled={savingId === c.id}
                    onClick={() => handleUpdate(c.id, "resolved")}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
