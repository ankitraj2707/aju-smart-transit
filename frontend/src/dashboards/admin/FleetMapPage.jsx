import LiveFleetMap from "../../maps/LiveFleetMap";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

export default function FleetMapPage() {
  const { theme } = useTheme();
  const { token } = useAuth();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Live Fleet Tracking</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          OpenStreetMap + Leaflet + Socket.IO real-time monitoring
        </p>
      </div>
      <LiveFleetMap theme={theme} token={token} />
    </div>
  );
}
