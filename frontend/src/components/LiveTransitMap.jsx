import { useState } from "react";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import RouteDirectionsLayer from "./RouteDirectionsLayer";

const DEFAULT_CENTER = { lat: 22.8046, lng: 86.2029 }; // Jamshedpur

export default function LiveTransitMap({
  stops = [],
  liveBusPosition = null,
  height = "480px",
  strokeColor = "#3b1fff",
}) {
  const [map, setMap] = useState(null);

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
  });

  if (loadError) {
    return (
      <div
        className="flex w-full items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-950/40 text-sm text-rose-200"
        style={{ height }}
      >
        Failed to load Google Maps. Check your API key and Directions API
        settings.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div
        className="flex w-full items-center justify-center rounded-2xl border border-white/10 bg-slate-900/60 text-sm text-slate-300"
        style={{ height }}
      >
        Loading map...
      </div>
    );
  }

  return (
    <div
      className="w-full overflow-hidden rounded-2xl border border-white/15 shadow-2xl"
      style={{ height }}
    >
      <GoogleMap
        mapContainerStyle={{ width: "100%", height: "100%" }}
        center={liveBusPosition || DEFAULT_CENTER}
        zoom={12}
        options={{
          mapTypeId: "hybrid", // Satellite view with road names & landmarks
          streetViewControl: false,
          mapTypeControl: true,
          fullscreenControl: true,
        }}
        onLoad={(mapInstance) => setMap(mapInstance)}
        onUnmount={() => setMap(null)}
      >
        {/* Route path, duration/distance badge, and stop markers */}
        <RouteDirectionsLayer
          stops={stops}
          map={map}
          strokeColor={strokeColor}
          showMarkers={true}
        />

        {/* Optional live bus marker */}
        {liveBusPosition &&
          Number.isFinite(Number(liveBusPosition.lat)) &&
          Number.isFinite(Number(liveBusPosition.lng)) && (
            <Marker
              position={{
                lat: Number(liveBusPosition.lat),
                lng: Number(liveBusPosition.lng),
              }}
              title="Live Bus Location"
              zIndex={40}
            />
          )}
      </GoogleMap>
    </div>
  );
}
