import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  Bus,
  Users,
  Route,
  AlertTriangle,
  Clock,
  CheckCircle2,
} from "lucide-react";
import api from "../../services/api";

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-5 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-slate-600 dark:text-white/80">
          {label}
        </p>
        <div className={`rounded-lg p-2 shadow-sm ${color}`}>
          <Icon className="h-4 w-4 text-white" />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold">{value}</p>
    </div>
  );
}

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/overview")
      .then((res) => setStats(res.data.data))
      .catch((err) =>
        setError(
          err.response?.data?.message || "Failed to load dashboard stats.",
        ),
      );
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-rose-400/50 bg-rose-950/60 p-4 text-sm text-rose-100 backdrop-blur-md">
        {error}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-sm text-slate-700 dark:text-white/85">
        Loading overview statistics...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold drop-shadow-sm">Fleet Overview</h1>
        <p className="text-sm text-slate-700 dark:text-white/80">
          Real-time summary of AJU Smart Transit operations
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total Buses"
          value={stats.totalBuses}
          icon={Bus}
          color="bg-blue-600"
        />
        <StatCard
          label="Active Buses"
          value={stats.activeBuses}
          icon={CheckCircle2}
          color="bg-emerald-600"
        />
        <StatCard
          label="Total Students"
          value={stats.totalStudents}
          icon={Users}
          color="bg-indigo-600"
        />
        <StatCard
          label="Pending Approvals"
          value={stats.pendingRegistrations}
          icon={Clock}
          color="bg-amber-600"
        />
        <StatCard
          label="Total Routes"
          value={stats.totalRoutes}
          icon={Route}
          color="bg-cyan-600"
        />
        <StatCard
          label="Active Alerts"
          value={stats.emergencyAlerts}
          icon={AlertTriangle}
          color="bg-rose-600"
        />
      </div>

      <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
        <h2 className="mb-4 text-base font-semibold">
          Monthly Maintenance Expenses (INR)
        </h2>
        {stats.monthlyMaintenance.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-600 dark:text-white/75">
            No maintenance records logged yet.
          </p>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyMaintenance}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#94a3b8"
                  opacity={0.3}
                />
                <XAxis dataKey="month" stroke="#cbd5e1" fontSize={12} />
                <YAxis stroke="#cbd5e1" fontSize={12} />
                <Tooltip />
                <Bar dataKey="total" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
