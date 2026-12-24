import { useEffect, useMemo, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
} from "react-leaflet";
import L from "leaflet";
import { io } from "socket.io-client";
import { Clock, Navigation, Route } from "lucide-react";
import api from "../services/api";
import "leaflet/dist/leaflet.css";

// Fix default Leaflet marker icons in Vite builds
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const AJU_CAMPUS_CENTER = [22.8046, 86.2029];
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export default function LiveFleetMap({ theme = "dark", token }) {
  const [buses, setBuses] = useState({});
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState("");
  const [selectedStopId, setSelectedStopId] = useState("");
  const [etaInfo, setEtaInfo] = useState(null);
  const [etaLoading, setEtaLoading] = useState(false);

  // 1. Hydrate latest bus locations & routes from backend
  useEffect(() => {
    let isMounted = true;

    api
      .get("/tracking/latest-locations")
      .then((res) => {
        if (!isMounted) return;
        const map = {};
        for (const loc of res.data.data || []) {
          map[loc.bus_id] = {
            ...loc,
            timestamp: loc.recorded_at,
            receivedAt: new Date().toISOString(),
          };
        }
        setBuses(map);
      })
      .catch(() => {});

    api
      .get("/tracking/routes")
      .then((res) => {
        if (!isMounted) return;
        const list = res.data.data || [];
        setRoutes(list);
        if (list.length > 0) {
          setSelectedRouteId(list[0].id);
          const firstStop = list[0].route_stops?.[0]?.stops;
          if (firstStop?.id) setSelectedStopId(firstStop.id);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Real-time Socket.IO updates
  useEffect(() => {
    const socket = io(SOCKET_URL, {
      auth: token ? { token } : undefined,
      transports: ["websocket", "polling"],
    });

    const handleLocationUpdate = (payload) => {
      if (
        !payload?.bus_id ||
        payload.latitude == null ||
        payload.longitude == null
      ) {
        return;
      }

      setBuses((prev) => ({
        ...prev,
        [payload.bus_id]: {
          ...prev[payload.bus_id],
          ...payload,
          receivedAt: new Date().toISOString(),
        },
      }));
    };

    socket.on("bus:location_update", handleLocationUpdate);

    return () => {
      socket.off("bus:location_update", handleLocationUpdate);
      socket.disconnect();
    };
  }, [token]);

  const activeBuses = useMemo(() => Object.values(buses), [buses]);
  const selectedRoute = useMemo(
    () => routes.find((r) => r.id === selectedRouteId) || null,
    [routes, selectedRouteId],
  );

  const validStops = useMemo(() => {
    return (selectedRoute?.route_stops || [])
      .map((rs) => ({
        ...rs.stops,
        scheduled_time: rs.scheduled_time,
        stop_order: rs.stop_order,
      }))
      .filter((s) => s.latitude != null && s.longitude != null);
  }, [selectedRoute]);

  const polylinePositions = useMemo(
    () => validStops.map((s) => [Number(s.latitude), Number(s.longitude)]),
    [validStops],
  );

  const handleCalculateETA = async () => {
    const targetStop = validStops.find((s) => s.id === selectedStopId);
    const liveBus = activeBuses[0];

    if (!targetStop || !liveBus) {
      setEtaInfo({
        error:
          "Need at least one active bus and a selected stop with coordinates.",
      });
      return;
    }

    setEtaLoading(true);
    setEtaInfo(null);
    try {
      const res = await api.get("/tracking/eta", {
        params: {
          fromLat: liveBus.latitude,
          fromLng: liveBus.longitude,
          toLat: targetStop.latitude,
          toLng: targetStop.longitude,
        },
      });
      setEtaInfo({
        ...res.data.data,
        stopName: targetStop.stop_name,
      });
    } catch (err) {
      setEtaInfo({
        error: err.response?.data?.message || "Could not calculate ETA.",
      });
    } finally {
      setEtaLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Frosted Route & ETA Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/65 p-3.5 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <Route className="h-4 w-4 text-blue-500" />
          <select
            value={selectedRouteId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedRouteId(id);
              const nextRoute = routes.find((r) => r.id === id);
              const firstStop = nextRoute?.route_stops?.[0]?.stops;
              setSelectedStopId(firstStop?.id || "");
              setEtaInfo(null);
            }}
            className="rounded-xl border border-slate-300/70 bg-white/80 px-3 py-1.5 text-xs dark:border-white/20 dark:bg-slate-900/70"
          >
            <option value="">All Routes</option>
            {routes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.route_code} — {r.route_name}
              </option>
            ))}
          </select>
        </div>

        {validStops.length > 0 && (
          <>
            <select
              value={selectedStopId}
              onChange={(e) => setSelectedStopId(e.target.value)}
              className="rounded-xl border border-slate-300/70 bg-white/80 px-3 py-1.5 text-xs dark:border-white/20 dark:bg-slate-900/70"
            >
              {validStops.map((s) => (
                <option key={s.id} value={s.id}>
                  Stop {s.stop_order}: {s.stop_name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleCalculateETA}
              disabled={etaLoading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
            >
              <Navigation className="h-3.5 w-3.5" />
              {etaLoading ? "Calculating..." : "Get Live ETA"}
            </button>
          </>
        )}

        <div className="ml-auto flex items-center gap-2 text-xs">
          <span className="rounded-lg bg-emerald-600/20 px-2.5 py-1 font-medium text-emerald-700 dark:text-emerald-300">
            {activeBuses.length} Active{" "}
            {activeBuses.length === 1 ? "Bus" : "Buses"}
          </span>
          {etaInfo && !etaInfo.error && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-blue-600/20 px-2.5 py-1 font-medium text-blue-700 dark:text-blue-200">
              <Clock className="h-3.5 w-3.5" />~{etaInfo.etaMinutes} min (
              {etaInfo.distanceKm} km) to {etaInfo.stopName}
            </span>
          )}
          {etaInfo?.error && (
            <span className="text-xs text-rose-500">{etaInfo.error}</span>
          )}
        </div>
      </div>

      {/* Map Container */}
      <div className="relative z-0 h-[calc(100vh-15rem)] min-h-[420px] w-full overflow-hidden rounded-2xl border border-slate-200/70 bg-white/40 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
        <MapContainer
          center={AJU_CAMPUS_CENTER}
          zoom={12}
          scrollWheelZoom
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            className={theme === "dark" ? "dark-map-tiles" : ""}
          />

          {/* Route Polyline */}
          {polylinePositions.length >= 2 && (
            <Polyline
              positions={polylinePositions}
              pathOptions={{ color: "#2563eb", weight: 4, opacity: 0.85 }}
            />
          )}

          {/* Ordered Stop Markers */}
          {validStops.map((stop) => (
            <CircleMarker
              key={stop.id}
              center={[Number(stop.latitude), Number(stop.longitude)]}
              radius={6}
              pathOptions={{
                color: "#1d4ed8",
                fillColor: "#60a5fa",
                fillOpacity: 0.9,
              }}
            >
              <Popup>
                <div className="space-y-0.5 text-xs text-slate-800">
                  <p className="font-bold">
                    Stop {stop.stop_order}: {stop.stop_name}
                  </p>
                  {stop.scheduled_time && (
                    <p>Scheduled: {stop.scheduled_time}</p>
                  )}
                  {stop.landmark && <p>Landmark: {stop.landmark}</p>}
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {/* Live Bus Markers */}
          {activeBuses.map((bus) => (
            <Marker key={bus.bus_id} position={[bus.latitude, bus.longitude]}>
              <Popup>
                <div className="space-y-1 text-xs text-slate-800">
                  <p className="font-bold">Bus ID: {bus.bus_id}</p>
                  {bus.speed != null && (
                    <p>Speed: {Number(bus.speed).toFixed(1)} km/h</p>
                  )}
                  {bus.heading != null && (
                    <p>Heading: {Math.round(bus.heading)}°</p>
                  )}
                  <p>
                    Updated:{" "}
                    {new Date(
                      bus.timestamp || bus.receivedAt,
                    ).toLocaleTimeString()}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
