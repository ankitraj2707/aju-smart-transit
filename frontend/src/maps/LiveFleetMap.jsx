import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CircleF,
  GoogleMap,
  InfoWindowF,
  MarkerF,
  PolylineF,
  useJsApiLoader,
} from "@react-google-maps/api";
import { io } from "socket.io-client";
import {
  Clock,
  Crosshair,
  Layers,
  MapPin,
  Navigation,
  Route,
} from "lucide-react";
import api from "../services/api";
import RouteDirectionsLayer from "../components/RouteDirectionsLayer";

// Exact coordinates for Arka Jain University (Jamshedpur, Jharkhand)
const AJU_CAMPUS_CENTER = { lat: 22.8433735, lng: 86.1024889 };

// 312/A, opp. Kerala Public School, Mohanpur, Gamharia 832108
const GAMHARIA_LOCATION = {
  position: { lat: 22.8206, lng: 86.0964 },
  label: "312/A, Opposite Kerala Public School",
  sublabel:
    "Mohanpur, Gamharia, Seraikela-Kharsawan, Jamshedpur, Jharkhand 832108",
};

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
const ROUTE_COLORS = [
  "#3b1fff",
  "#16a34a",
  "#9333ea",
  "#ea580c",
  "#0891b2",
  "#e11d48",
];
const MAP_CONTAINER_STYLE = { width: "100%", height: "100%" };

export default function LiveFleetMap({ token, defaultRouteId = "" }) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: "aju-google-map-script",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
  });

  const mapRef = useRef(null);
  const [mapInstance, setMapInstance] = useState(null);
  const [buses, setBuses] = useState({});
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState(defaultRouteId || "");
  const [selectedStopId, setSelectedStopId] = useState("");
  const [etaInfo, setEtaInfo] = useState(null);
  const [etaLoading, setEtaLoading] = useState(false);
  const [mapType, setMapType] = useState("hybrid"); // 'hybrid' | 'roadmap'
  const [activeInfo, setActiveInfo] = useState(null);

  const onMapLoad = useCallback((map) => {
    mapRef.current = map;
    setMapInstance(map);
  }, []);

  const onMapUnmount = useCallback(() => {
    mapRef.current = null;
    setMapInstance(null);
  }, []);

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
          // Use the driver's assigned route if provided, otherwise fall back to the first route
          const matchedRoute =
            list.find((r) => r.id === defaultRouteId) || list[0];

          setSelectedRouteId(matchedRoute.id);
          const firstStop = matchedRoute.route_stops?.[0]?.stops;
          if (firstStop?.id) setSelectedStopId(firstStop.id);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [defaultRouteId]);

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

  const visibleRoutes = useMemo(() => {
    const list = selectedRouteId
      ? routes.filter((r) => r.id === selectedRouteId)
      : routes;

    return list.map((route, idx) => {
      const stops = (route.route_stops || [])
        .map((rs) => ({
          ...rs.stops,
          scheduled_time: rs.scheduled_time,
          stop_order: rs.stop_order,
        }))
        .filter((s) => s.latitude != null && s.longitude != null);

      return {
        ...route,
        color: ROUTE_COLORS[idx % ROUTE_COLORS.length],
        stops,
        path: stops.map((s) => ({
          lat: Number(s.latitude),
          lng: Number(s.longitude),
        })),
      };
    });
  }, [routes, selectedRouteId]);

  const selectedRouteStops = useMemo(() => {
    if (!selectedRouteId) return [];
    return visibleRoutes[0]?.stops || [];
  }, [selectedRouteId, visibleRoutes]);

  // Fit bounds when viewing all routes (single route auto-fits inside RouteDirectionsLayer)
  useEffect(() => {
    if (!isLoaded || !mapRef.current || !window.google || selectedRouteId) {
      return;
    }
    const allPoints = visibleRoutes.flatMap((r) => r.path);
    if (allPoints.length === 0) return;

    const bounds = new window.google.maps.LatLngBounds();
    bounds.extend(AJU_CAMPUS_CENTER);
    bounds.extend(GAMHARIA_LOCATION.position);
    allPoints.forEach((pt) => bounds.extend(pt));
    mapRef.current.fitBounds(bounds, 48);
  }, [isLoaded, visibleRoutes, selectedRouteId]);

  const focusOn = (position, zoom = 16) => {
    if (!mapRef.current) return;
    mapRef.current.panTo(position);
    mapRef.current.setZoom(zoom);
  };

  const handleCalculateETA = async () => {
    const targetStop = selectedRouteStops.find((s) => s.id === selectedStopId);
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

  // Opens Google Maps app/site with turn-by-turn directions for the selected route
  const handleStartNavigation = () => {
    if (selectedRouteStops.length < 2) return;

    const first = selectedRouteStops[0];
    const last = selectedRouteStops[selectedRouteStops.length - 1];
    const middle = selectedRouteStops.slice(1, -1);

    const origin = `${first.latitude},${first.longitude}`;
    const destination = `${last.latitude},${last.longitude}`;
    const waypoints = middle
      .map((s) => `${s.latitude},${s.longitude}`)
      .join("|");

    const params = new URLSearchParams({
      api: "1",
      origin,
      destination,
      travelmode: "driving",
    });

    if (waypoints) {
      params.set("waypoints", waypoints);
    }

    const url = `https://www.google.com/maps/dir/?${params.toString()}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  if (loadError) {
    return (
      <div className="rounded-2xl border border-rose-400/50 bg-rose-950/60 p-6 text-sm text-rose-100">
        Failed to load Google Maps. Check that{" "}
        <code>VITE_GOOGLE_MAPS_API_KEY</code> is set in{" "}
        <code>frontend/.env</code> and that the Maps JavaScript API is enabled
        in Google Cloud Console.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Frosted Route, View Toggle & ETA Bar */}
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
            <option value="">All Routes ({routes.length})</option>
            {routes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.route_code} — {r.route_name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => focusOn(AJU_CAMPUS_CENTER, 16)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/70 bg-white/80 px-3 py-1.5 text-xs font-semibold hover:bg-white dark:border-white/20 dark:bg-slate-900/70"
        >
          <Crosshair className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          AJU Campus
        </button>

        <button
          type="button"
          onClick={() => focusOn(GAMHARIA_LOCATION.position, 17)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-orange-300/70 bg-orange-50/90 px-3 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-100 dark:border-orange-500/40 dark:bg-orange-950/50 dark:text-orange-300"
        >
          <MapPin className="h-3.5 w-3.5" />
          312/A Gamharia
        </button>

        <button
          type="button"
          onClick={() =>
            setMapType((prev) => (prev === "roadmap" ? "hybrid" : "roadmap"))
          }
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/70 bg-white/80 px-3 py-1.5 text-xs font-semibold hover:bg-white dark:border-white/20 dark:bg-slate-900/70"
        >
          <Layers className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          {mapType === "roadmap" ? "Satellite View" : "Street View"}
        </button>

        {selectedRouteStops.length > 0 && (
          <>
            <select
              value={selectedStopId}
              onChange={(e) => setSelectedStopId(e.target.value)}
              className="rounded-xl border border-slate-300/70 bg-white/80 px-3 py-1.5 text-xs dark:border-white/20 dark:bg-slate-900/70"
            >
              {selectedRouteStops.map((s) => (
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

            {selectedRouteStops.length >= 2 && (
              <button
                type="button"
                onClick={handleStartNavigation}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <Navigation className="h-3.5 w-3.5" />
                Start Navigation
              </button>
            )}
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

      {/* Google Map Container */}
      <div className="relative z-0 h-[calc(100vh-15rem)] min-h-[420px] w-full overflow-hidden rounded-2xl border border-slate-200/70 bg-white/40 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
        {!isLoaded ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-600 dark:text-white/75">
            Loading Google Maps...
          </div>
        ) : (
          <GoogleMap
            mapContainerStyle={MAP_CONTAINER_STYLE}
            center={GAMHARIA_LOCATION.position}
            zoom={14}
            mapTypeId={mapType}
            onLoad={onMapLoad}
            onUnmount={onMapUnmount}
            options={{
              mapTypeControl: true,
              streetViewControl: false,
              fullscreenControl: true,
            }}
          >
            {/* Arka Jain University Campus Marker */}
            <MarkerF
              position={AJU_CAMPUS_CENTER}
              label={{
                text: "AJU",
                color: "#ffffff",
                fontWeight: "bold",
                fontSize: "11px",
              }}
              onClick={() =>
                setActiveInfo({
                  id: "aju",
                  position: AJU_CAMPUS_CENTER,
                  title: "Arka Jain University",
                  details: [
                    "Jamshedpur, Jharkhand",
                    "22.8433735° N, 86.1024889° E",
                  ],
                })
              }
            />

            {/* 312/A, Opposite Kerala Public School, Mohanpur, Gamharia Marker */}
            <MarkerF
              position={GAMHARIA_LOCATION.position}
              label={{
                text: "KPS",
                color: "#ffffff",
                fontWeight: "bold",
                fontSize: "11px",
              }}
              onClick={() =>
                setActiveInfo({
                  id: "gamharia",
                  position: GAMHARIA_LOCATION.position,
                  title: GAMHARIA_LOCATION.label,
                  details: [GAMHARIA_LOCATION.sublabel],
                })
              }
            />

            {/* Road-following route with duration/distance badge when a route is selected */}
            {selectedRouteId && selectedRouteStops.length >= 2 && (
              <RouteDirectionsLayer
                stops={selectedRouteStops}
                map={mapInstance}
                strokeColor={visibleRoutes[0]?.color || "#3b1fff"}
                showMarkers={true}
              />
            )}

            {/* Route Polylines & Ordered Stop Circles */}
            {visibleRoutes.map((route) => (
              <div key={route.id}>
                {/* Only draw fallback straight polyline when viewing All Routes */}
                {!selectedRouteId && route.path.length >= 2 && (
                  <PolylineF
                    path={route.path}
                    options={{
                      strokeColor: route.color,
                      strokeOpacity: 0.9,
                      strokeWeight: 4,
                    }}
                  />
                )}

                {route.stops.map((stop) => {
                  const pos = {
                    lat: Number(stop.latitude),
                    lng: Number(stop.longitude),
                  };
                  return (
                    <CircleF
                      key={`${route.id}-${stop.id}`}
                      center={pos}
                      radius={45}
                      options={{
                        strokeColor: route.color,
                        strokeOpacity: 1,
                        strokeWeight: 2,
                        fillColor: "#ffffff",
                        fillOpacity: 0.95,
                      }}
                      onClick={() =>
                        setActiveInfo({
                          id: `${route.id}-${stop.id}`,
                          position: pos,
                          title: `${route.route_code} · Stop ${stop.stop_order}: ${stop.stop_name}`,
                          details: [
                            stop.scheduled_time
                              ? `Scheduled: ${stop.scheduled_time}`
                              : null,
                            stop.landmark ? `Landmark: ${stop.landmark}` : null,
                          ].filter(Boolean),
                        })
                      }
                    />
                  );
                })}
              </div>
            ))}

            {/* Live Bus Markers */}
            {activeBuses.map((bus) => {
              const pos = {
                lat: Number(bus.latitude),
                lng: Number(bus.longitude),
              };
              return (
                <MarkerF
                  key={bus.bus_id}
                  position={pos}
                  label={{
                    text: "BUS",
                    color: "#ffffff",
                    fontWeight: "bold",
                    fontSize: "10px",
                  }}
                  onClick={() =>
                    setActiveInfo({
                      id: `bus-${bus.bus_id}`,
                      position: pos,
                      title: `Bus ID: ${bus.bus_id}`,
                      details: [
                        bus.speed != null
                          ? `Speed: ${Number(bus.speed).toFixed(1)} km/h`
                          : null,
                        bus.heading != null
                          ? `Heading: ${Math.round(bus.heading)}°`
                          : null,
                        `Updated: ${new Date(bus.timestamp || bus.receivedAt).toLocaleTimeString()}`,
                      ].filter(Boolean),
                    })
                  }
                />
              );
            })}

            {/* Shared InfoWindow */}
            {activeInfo && (
              <InfoWindowF
                position={activeInfo.position}
                onCloseClick={() => setActiveInfo(null)}
              >
                <div className="space-y-0.5 text-xs text-slate-800">
                  <p className="font-bold">{activeInfo.title}</p>
                  {activeInfo.details.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </InfoWindowF>
            )}
          </GoogleMap>
        )}
      </div>
    </div>
  );
}
