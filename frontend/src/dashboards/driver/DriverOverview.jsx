import { useEffect, useRef, useState } from "react";
import {
  Bus,
  Navigation,
  Play,
  Radio,
  Square,
  AlertCircle,
} from "lucide-react";
import api from "../../services/api";

export default function DriverOverview() {
  const [data, setData] = useState(null);
  const [selectedRouteId, setSelectedRouteId] = useState("");
  const [activeTrip, setActiveTrip] = useState(null);
  const [tracking, setTracking] = useState(false);
  const [lastFix, setLastFix] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");

  const watchIdRef = useRef(null);
  const lastSentRef = useRef(0);

  useEffect(() => {
    let isMounted = true;

    api
      .get("/driver/assignment")
      .then((res) => {
        if (!isMounted) return;
        const payload = res.data.data;
        setData(payload);
        setActiveTrip(payload.activeTrip || null);
        if (payload.routes?.length > 0) {
          setSelectedRouteId(payload.routes[0].id);
        }
      })
      .catch((err) => {
        if (isMounted)
          setError(
            err.response?.data?.message || "Failed to load driver data.",
          );
      });

    return () => {
      isMounted = false;
      if (watchIdRef.current != null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const bus = data?.driver?.buses;

  const handleStartTrip = async () => {
    setError("");
    setStatusMsg("");
    try {
      const res = await api.post("/driver/trips/start", {
        route_id: selectedRouteId || null,
      });
      setActiveTrip(res.data.data);
      setStatusMsg("Trip started. You can now begin live GPS sharing.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not start trip.");
    }
  };

  const handleEndTrip = async () => {
    if (!activeTrip) return;
    stopGpsTracking();
    setError("");
    try {
      await api.post(`/driver/trips/${activeTrip.id}/end`);
      setActiveTrip(null);
      setStatusMsg("Trip ended successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not end trip.");
    }
  };

  const startGpsTracking = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    if (!bus?.id) {
      setError("No bus assigned to track.");
      return;
    }

    setError("");
    setTracking(true);
    setStatusMsg("Live GPS tracking active. Keep this browser tab open.");

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude, speed, heading, accuracy } = pos.coords;
        const speedKmh = speed != null && speed >= 0 ? speed * 3.6 : 0;
        const now = Date.now();
        // Adaptive interval: 5s when moving, 30s when stationary
        const minIntervalMs = speedKmh > 2 ? 5000 : 30000;

        setLastFix({
          latitude,
          longitude,
          speed: speedKmh,
          heading,
          accuracy,
          time: new Date(pos.timestamp).toLocaleTimeString(),
        });

        if (now - lastSentRef.current < minIntervalMs) return;
        lastSentRef.current = now;

        try {
          await api.post("/driver/location", {
            bus_id: bus.id,
            trip_id: activeTrip?.id || null,
            latitude,
            longitude,
            speed: speedKmh,
            heading,
            accuracy,
            timestamp: new Date(pos.timestamp).toISOString(),
            gps_source: "browser",
          });
        } catch {
          // Keep watching even if a single upload fails
        }
      },
      (geoErr) => {
        setError(`GPS Error: ${geoErr.message}`);
        stopGpsTracking();
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      },
    );
  };

  const stopGpsTracking = () => {
    if (watchIdRef.current != null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setTracking(false);
    setStatusMsg("GPS tracking stopped.");
  };

  if (!data) {
    return (
      <div className="text-sm text-slate-700 dark:text-white/85">
        Loading driver portal...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold drop-shadow-sm">
          Trip & GPS Control
        </h1>
        <p className="text-sm text-slate-700 dark:text-white/80">
          Manage your active trip and share live bus location
        </p>
      </div>

      {/* Browser GPS Limitation Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-400/50 bg-amber-950/40 p-4 text-xs text-amber-100 backdrop-blur-md">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <p>
          <strong>Browser GPS Notice:</strong> Keep this browser tab open and
          the screen awake while driving. Mobile browsers typically throttle or
          pause GPS updates if the tab is closed or the phone is locked.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/50 bg-rose-950/60 p-3.5 text-sm text-rose-100 backdrop-blur-md">
          {error}
        </div>
      )}
      {statusMsg && (
        <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/50 p-3.5 text-sm text-emerald-100 backdrop-blur-md">
          {statusMsg}
        </div>
      )}

      {/* Assigned Bus & Trip Controls */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2.5 text-white">
              <Bus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold">
                {bus?.bus_number || "No Bus Assigned"}
              </h2>
              <p className="text-xs text-slate-600 dark:text-white/75">
                {bus?.registration_number || "Contact admin for bus assignment"}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {!activeTrip ? (
              <>
                <select
                  value={selectedRouteId}
                  onChange={(e) => setSelectedRouteId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900/60"
                >
                  {(data.routes || []).map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.route_code} — {r.route_name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleStartTrip}
                  disabled={!bus}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  <Play className="h-4 w-4" /> Start Trip
                </button>
              </>
            ) : (
              <button
                onClick={handleEndTrip}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-500"
              >
                <Square className="h-4 w-4" /> End Active Trip
              </button>
            )}
          </div>
        </div>

        {/* GPS Tracking Card */}
        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Radio
                className={`h-5 w-5 ${tracking ? "animate-pulse text-emerald-500" : "text-slate-400"}`}
              />
              <h2 className="text-base font-semibold">Live GPS Sharing</h2>
            </div>
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium">
              {tracking ? "Live" : "Stopped"}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-white/40 p-3 dark:bg-slate-950/40">
              <p className="text-slate-500 dark:text-white/60">Speed</p>
              <p className="mt-1 text-base font-bold">
                {lastFix ? `${lastFix.speed.toFixed(1)} km/h` : "—"}
              </p>
            </div>
            <div className="rounded-xl bg-white/40 p-3 dark:bg-slate-950/40">
              <p className="text-slate-500 dark:text-white/60">Accuracy</p>
              <p className="mt-1 text-base font-bold">
                {lastFix?.accuracy != null
                  ? `±${Math.round(lastFix.accuracy)} m`
                  : "—"}
              </p>
            </div>
            <div className="col-span-2 rounded-xl bg-white/40 p-3 dark:bg-slate-950/40">
              <p className="text-slate-500 dark:text-white/60">Coordinates</p>
              <p className="mt-1 font-mono text-xs">
                {lastFix
                  ? `${lastFix.latitude.toFixed(5)}, ${lastFix.longitude.toFixed(5)} · ${lastFix.time}`
                  : "Waiting for GPS fix..."}
              </p>
            </div>
          </div>

          <div className="mt-4">
            {!tracking ? (
              <button
                onClick={startGpsTracking}
                disabled={!bus}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                <Navigation className="h-4 w-4" /> Start GPS Tracking
              </button>
            ) : (
              <button
                onClick={stopGpsTracking}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 py-2.5 text-sm font-semibold text-white hover:bg-amber-500"
              >
                <Square className="h-4 w-4" /> Stop GPS Tracking
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
