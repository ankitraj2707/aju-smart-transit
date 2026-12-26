import { useEffect, useState } from "react";
import { Bus, Clock, MapPin, Phone, Route, ShieldCheck } from "lucide-react";
import api from "../../services/api";
import StudentRouteSelector from "../../components/StudentRouteSelector";

export default function StudentOverview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const refreshTransport = async () => {
    try {
      const res = await api.get("/student/my-transport");
      setData(res.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your transport details.",
      );
    }
  };

  useEffect(() => {
    let isMounted = true;

    api
      .get("/student/my-transport")
      .then((res) => {
        if (isMounted) setData(res.data.data);
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load your transport details.",
          );
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-rose-400/50 bg-rose-950/60 p-4 text-sm text-rose-100 backdrop-blur-md">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-sm text-slate-700 dark:text-white/85">
        Loading your transit info...
      </div>
    );
  }

  const { profile, assignment, driver } = data;
  const bus = assignment?.buses;
  const route = assignment?.routes;
  const stops = [...(route?.route_stops || [])].sort(
    (a, b) => (a.stop_order || 0) - (b.stop_order || 0),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold drop-shadow-sm">
          Welcome, {profile?.full_name || "Student"}
        </h1>
        <p className="text-sm text-slate-700 dark:text-white/80">
          Your assigned university bus, route, and schedule
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-5 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600 dark:text-white/80">
              Assigned Bus
            </span>
            <div className="rounded-lg bg-blue-600 p-2 text-white">
              <Bus className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-xl font-bold">
            {bus?.bus_number || "Not Assigned"}
          </p>
          <p className="text-xs text-slate-600 dark:text-white/70">
            {bus?.registration_number || "Waiting for admin allocation"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-5 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600 dark:text-white/80">
              Assigned Route
            </span>
            <div className="rounded-lg bg-cyan-600 p-2 text-white">
              <Route className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-xl font-bold">{route?.route_code || "—"}</p>
          <p className="text-xs text-slate-600 dark:text-white/70">
            {route
              ? `${route.origin} → ${route.destination}`
              : "No route assigned yet"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-5 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600 dark:text-white/80">
              Account Status
            </span>
            <div className="rounded-lg bg-emerald-600 p-2 text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-xl font-bold capitalize">
            {profile?.approval_status || "pending"}
          </p>
          <p className="text-xs text-slate-600 dark:text-white/70">
            Pass:{" "}
            {assignment?.is_active
              ? "Active"
              : assignment?.pass_status || "Inactive"}
          </p>
        </div>
      </div>

      {/* Self-Service Route Selector */}
      <StudentRouteSelector
        currentRouteId={route?.id}
        onRouteSaved={refreshTransport}
      />

      {/* Driver Info & Route Stops */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          <h2 className="text-base font-semibold">Driver Information</h2>
          {driver ? (
            <div className="mt-4 space-y-2 text-sm">
              <p className="font-semibold">
                {driver.profiles?.full_name || "Driver"}
              </p>
              <p className="flex items-center gap-2 text-xs text-slate-600 dark:text-white/75">
                <Phone className="h-3.5 w-3.5" />
                {driver.profiles?.phone || "Not provided"}
              </p>
              <p className="text-xs text-slate-600 dark:text-white/75">
                License: {driver.license_number || "—"}
              </p>
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-600 dark:text-white/70">
              No driver assigned to your bus yet.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40 lg:col-span-2">
          <h2 className="text-base font-semibold">Route Stops & Schedule</h2>
          {stops.length === 0 ? (
            <p className="mt-3 text-xs text-slate-600 dark:text-white/70">
              Stops will appear here once your route is assigned.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {stops.map((rs, idx) => (
                <div
                  key={rs.stops?.id || idx}
                  className="flex items-center justify-between rounded-xl border border-slate-200/60 bg-white/40 px-4 py-2.5 text-sm dark:border-white/10 dark:bg-slate-950/30"
                >
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-blue-500" />
                    <span className="font-medium">
                      {rs.stops?.stop_name || "Stop"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-white/75">
                    <Clock className="h-3.5 w-3.5" />
                    {rs.scheduled_time || "—"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
