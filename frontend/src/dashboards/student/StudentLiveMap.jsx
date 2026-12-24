import LiveFleetMap from "../../maps/LiveFleetMap";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

export default function StudentLiveMap() {
  const { theme } = useTheme();
  const { token } = useAuth();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold drop-shadow-sm">Live Bus Tracking</h1>
        <p className="text-sm text-slate-700 dark:text-white/80">
          Real-time bus locations on OpenStreetMap
        </p>
      </div>
      <LiveFleetMap theme={theme} token={token} />
    </div>
  );
}
