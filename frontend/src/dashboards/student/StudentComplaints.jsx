import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import api from "../../services/api";

export default function StudentComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [form, setForm] = useState({
    category: "delay",
    subject: "",
    description: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    api.get("/student/complaints").then((res) => {
      if (isMounted) setComplaints(res.data.data || []);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post("/student/complaints", form);
      setComplaints((prev) => [res.data.data, ...prev]);
      setForm({ category: "delay", subject: "", description: "" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold drop-shadow-sm">
        Complaints & Feedback
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-2xl border border-slate-200/70 bg-white/65 p-5 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60"
          >
            <option value="delay">Bus Delay</option>
            <option value="driver_behavior">Driver Behavior</option>
            <option value="bus_condition">Bus Condition</option>
            <option value="route">Route Issue</option>
            <option value="general">General Feedback</option>
          </select>
          <input
            required
            placeholder="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60"
          />
        </div>
        <textarea
          required
          rows={3}
          placeholder="Describe your issue or feedback..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60"
        />
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
        >
          <Send className="h-4 w-4" /> Submit
        </button>
      </form>

      <div className="space-y-3">
        {complaints.length === 0 ? (
          <p className="rounded-2xl border border-slate-200/70 bg-white/65 p-6 text-center text-sm text-slate-600 backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40 dark:text-white/75">
            No complaints or feedback submitted yet.
          </p>
        ) : (
          complaints.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-200/70 bg-white/65 p-4 backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40"
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold">{c.subject}</p>
                <span className="rounded-lg bg-blue-600/20 px-2.5 py-0.5 text-xs font-medium capitalize text-blue-600 dark:text-blue-300">
                  {c.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-white/75">
                {c.description}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
