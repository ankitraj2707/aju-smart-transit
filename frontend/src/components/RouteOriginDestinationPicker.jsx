import { useCallback, useEffect, useState } from "react";
import { GoogleMap, MarkerF, useJsApiLoader } from "@react-google-maps/api";
import { MapPin, Navigation, RotateCcw } from "lucide-react";
import RouteDirectionsLayer from "./RouteDirectionsLayer";

const AJU_CAMPUS_CENTER = { lat: 22.8433735, lng: 86.1024889 };
const MAP_CONTAINER_STYLE = { width: "100%", height: "100%" };

export default function RouteOriginDestinationPicker({
  initialOrigin = null,
  initialDestination = null,
  onChange,
  height = "420px",
}) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: "aju-google-map-script",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
  });

  const [mapInstance, setMapInstance] = useState(null);
  const [activeMode, setActiveMode] = useState("origin"); // 'origin' | 'destination'
  const [origin, setOrigin] = useState(initialOrigin);
  const [destination, setDestination] = useState(initialDestination);

  // Sync changes back to the parent Admin form
  useEffect(() => {
    if (onChange) {
      onChange({ origin, destination });
    }
  }, [origin, destination, onChange]);

  const handleMapClick = useCallback(
    (e) => {
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();

      if (activeMode === "origin") {
        setOrigin({
          lat,
          lng,
          name: `Origin (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
        });
        // Automatically switch to destination after picking origin
        setActiveMode("destination");
      } else {
        setDestination({
          lat,
          lng,
          name: `Destination (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
        });
      }
    },
    [activeMode],
  );

  const handleReset = () => {
    setOrigin(null);
    setDestination(null);
    setActiveMode("origin");
  };

  const previewStops =
    origin && destination
      ? [
          {
            id: "picker-origin",
            name: origin.name || "Origin",
            lat: origin.lat,
            lng: origin.lng,
          },
          {
            id: "picker-destination",
            name: destination.name || "Destination",
            lat: destination.lat,
            lng: destination.lng,
          },
        ]
      : [];

  if (loadError) {
    return (
      <div className="rounded-2xl border border-rose-400/50 bg-rose-950/60 p-4 text-xs text-rose-100">
        Failed to load Google Maps. Verify <code>VITE_GOOGLE_MAPS_API_KEY</code>{" "}
        in <code>frontend/.env</code>.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Mode Selector Bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-slate-900/60 p-2.5 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setActiveMode("origin")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            activeMode === "origin"
              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/30"
              : "bg-white/10 text-slate-200 hover:bg-white/20"
          }`}
        >
          <MapPin className="h-3.5 w-3.5" />
          Pick Origin on Map
        </button>

        <button
          type="button"
          onClick={() => setActiveMode("destination")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            activeMode === "destination"
              ? "bg-rose-600 text-white shadow-lg shadow-rose-600/30"
              : "bg-white/10 text-slate-200 hover:bg-white/20"
          }`}
        >
          <Navigation className="h-3.5 w-3.5" />
          Pick Destination on Map
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/15"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Selected Coordinates Summary */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-3 py-2 text-xs">
          <p className="font-semibold text-emerald-300">Origin (Start)</p>
          <p className="mt-0.5 text-slate-200">
            {origin
              ? `${origin.lat.toFixed(6)}, ${origin.lng.toFixed(6)}`
              : "Click on the map to set origin"}
          </p>
        </div>

        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-xs">
          <p className="font-semibold text-rose-300">Destination (End)</p>
          <p className="mt-0.5 text-slate-200">
            {destination
              ? `${destination.lat.toFixed(6)}, ${destination.lng.toFixed(6)}`
              : "Click on the map to set destination"}
          </p>
        </div>
      </div>

      {/* Interactive Hybrid Map */}
      <div
        className="w-full overflow-hidden rounded-2xl border border-white/15 shadow-xl"
        style={{ height }}
      >
        {!isLoaded ? (
          <div className="flex h-full items-center justify-center bg-slate-900/60 text-sm text-slate-300">
            Loading Google Maps...
          </div>
        ) : (
          <GoogleMap
            mapContainerStyle={MAP_CONTAINER_STYLE}
            center={origin || destination || AJU_CAMPUS_CENTER}
            zoom={13}
            onClick={handleMapClick}
            onLoad={(map) => setMapInstance(map)}
            onUnmount={() => setMapInstance(null)}
            options={{
              mapTypeId: "hybrid",
              streetViewControl: false,
              mapTypeControl: true,
              fullscreenControl: true,
            }}
          >
            {/* Show individual markers before both points are selected */}
            {origin && !destination && (
              <MarkerF
                position={{ lat: origin.lat, lng: origin.lng }}
                title="Origin"
                icon={{
                  path: window.google.maps.SymbolPath.CIRCLE,
                  scale: 8,
                  fillColor: "#ffffff",
                  fillOpacity: 1,
                  strokeColor: "#10b981",
                  strokeWeight: 3,
                }}
              />
            )}

            {destination && !origin && (
              <MarkerF
                position={{ lat: destination.lat, lng: destination.lng }}
                title="Destination"
              />
            )}

            {/* Draw road-following route + badge once both origin & destination exist */}
            {previewStops.length === 2 && (
              <RouteDirectionsLayer
                stops={previewStops}
                map={mapInstance}
                strokeColor="#3b1fff"
                showMarkers={true}
              />
            )}
          </GoogleMap>
        )}
      </div>
    </div>
  );
}
