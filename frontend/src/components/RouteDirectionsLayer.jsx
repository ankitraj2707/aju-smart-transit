import { useEffect, useState } from "react";
import {
  DirectionsRenderer,
  Marker,
  OverlayView,
  Polyline,
} from "@react-google-maps/api";
import { Bus } from "lucide-react";

export default function RouteDirectionsLayer({
  stops = [],
  map = null,
  strokeColor = "#3b1fff",
  showMarkers = true,
}) {
  const [directions, setDirections] = useState(null);
  const [routePath, setRoutePath] = useState([]);
  const [routeMeta, setRouteMeta] = useState(null);

  useEffect(() => {
    if (!window.google || !stops || stops.length < 2) {
      return;
    }

    const validStops = stops
      .map((s) => ({
        ...s,
        lat: Number(s.lat ?? s.latitude),
        lng: Number(s.lng ?? s.longitude),
      }))
      .filter((s) => Number.isFinite(s.lat) && Number.isFinite(s.lng));

    if (validStops.length < 2) {
      return;
    }

    let isCancelled = false;

    const origin = { lat: validStops[0].lat, lng: validStops[0].lng };
    const destination = {
      lat: validStops[validStops.length - 1].lat,
      lng: validStops[validStops.length - 1].lng,
    };

    const waypoints = validStops.slice(1, -1).map((stop) => ({
      location: { lat: stop.lat, lng: stop.lng },
      stopover: true,
    }));

    const directionsService = new window.google.maps.DirectionsService();

    directionsService.route(
      {
        origin,
        destination,
        waypoints,
        travelMode: window.google.maps.TravelMode.DRIVING,
        optimizeWaypoints: false,
      },
      (result, status) => {
        if (isCancelled) return;

        if (status === window.google.maps.DirectionsStatus.OK && result) {
          setDirections(result);

          const route = result.routes?.[0];
          const overviewPath = route?.overview_path || [];
          setRoutePath(overviewPath);

          // Sum total distance & duration across all legs
          const legs = route?.legs || [];
          const totalMeters = legs.reduce(
            (sum, leg) => sum + (leg.distance?.value || 0),
            0,
          );
          const totalSeconds = legs.reduce(
            (sum, leg) => sum + (leg.duration?.value || 0),
            0,
          );

          const distanceText = `${(totalMeters / 1000).toFixed(1)} km`;
          const totalMinutes = Math.max(1, Math.round(totalSeconds / 60));
          const durationText =
            totalMinutes >= 60
              ? `${Math.floor(totalMinutes / 60)} hr ${totalMinutes % 60} min`
              : `${totalMinutes} min`;

          // Place the floating badge at the midpoint of the route
          const midIndex = Math.floor(overviewPath.length / 2);
          const midPoint = overviewPath[midIndex];

          if (midPoint) {
            setRouteMeta({
              position: { lat: midPoint.lat(), lng: midPoint.lng() },
              durationText,
              distanceText,
            });
          } else {
            setRouteMeta(null);
          }

          if (map && route?.bounds) {
            map.fitBounds(route.bounds, 60);
          }
        } else {
          // Fallback straight line if Directions API isn't available
          setDirections(null);
          setRoutePath(validStops.map((s) => ({ lat: s.lat, lng: s.lng })));
          setRouteMeta(null);
        }
      },
    );

    return () => {
      isCancelled = true;
    };
  }, [stops, map]);

  if (!window.google || stops.length < 2) return null;

  return (
    <>
      {/* Thick road-following route line */}
      {directions && (
        <DirectionsRenderer
          directions={directions}
          options={{
            suppressMarkers: true,
            polylineOptions: {
              strokeColor,
              strokeOpacity: 0.95,
              strokeWeight: 7,
              zIndex: 10,
            },
          }}
        />
      )}

      {/* Fallback straight line if Directions API fails */}
      {!directions && routePath.length >= 2 && (
        <Polyline
          path={routePath}
          options={{
            strokeColor,
            strokeOpacity: 0.95,
            strokeWeight: 6,
            zIndex: 10,
          }}
        />
      )}

      {/* Floating Blue Duration & Distance Badge */}
      {routeMeta && (
        <OverlayView
          position={routeMeta.position}
          mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
        >
          <div className="pointer-events-none -translate-x-full -translate-y-1/2 rounded-md bg-blue-600 px-2.5 py-1.5 text-white shadow-xl ring-1 ring-white/20">
            <div className="flex items-center gap-1.5 whitespace-nowrap text-xs font-bold leading-tight">
              <Bus className="h-3.5 w-3.5 shrink-0" />
              <span>{routeMeta.durationText}</span>
            </div>
            <div className="whitespace-nowrap text-[11px] font-medium leading-tight text-blue-100">
              {routeMeta.distanceText}
            </div>
          </div>
        </OverlayView>
      )}

      {/* Start (white dot), Intermediate (small dots), Destination (red pin) */}
      {showMarkers &&
        stops.map((stop, index) => {
          const lat = Number(stop.lat ?? stop.latitude);
          const lng = Number(stop.lng ?? stop.longitude);
          if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

          const isFirst = index === 0;
          const isLast = index === stops.length - 1;
          const title = `${index + 1}. ${stop.name || stop.stop_name || "Stop"}`;

          if (isLast) {
            return (
              <Marker
                key={stop.id || `${lat}-${lng}-${index}`}
                position={{ lat, lng }}
                title={title}
                zIndex={30}
              />
            );
          }

          if (isFirst) {
            return (
              <Marker
                key={stop.id || `${lat}-${lng}-${index}`}
                position={{ lat, lng }}
                title={title}
                zIndex={30}
                icon={{
                  path: window.google.maps.SymbolPath.CIRCLE,
                  scale: 8,
                  fillColor: "#ffffff",
                  fillOpacity: 1,
                  strokeColor: "#1e293b",
                  strokeWeight: 2,
                }}
              />
            );
          }

          return (
            <Marker
              key={stop.id || `${lat}-${lng}-${index}`}
              position={{ lat, lng }}
              title={title}
              zIndex={20}
              icon={{
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 5,
                fillColor: "#ffffff",
                fillOpacity: 1,
                strokeColor: strokeColor,
                strokeWeight: 2,
              }}
            />
          );
        })}
    </>
  );
}
