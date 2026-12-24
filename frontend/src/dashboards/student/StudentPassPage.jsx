import { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { CheckCircle2, QrCode, RefreshCw } from "lucide-react";
import api from "../../services/api";

export default function StudentPassPage() {
  const [pass, setPass] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchPass = async () => {
      try {
        const res = await api.get("/attendance/my-pass");
        if (!isMounted) return;
        setPass(res.data.data);
      } catch (err) {
        if (!isMounted) return;
        setError(err.response?.data?.message || "Failed to load QR pass.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPass();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleRefresh = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.get("/attendance/my-pass");
      setPass(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to refresh QR pass.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold drop-shadow-sm">
            My Digital Bus Pass
          </h1>
          <p className="text-sm text-slate-700 dark:text-white/80">
            Show this QR code to the driver when boarding
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300/70 bg-white/60 px-3.5 py-2 text-xs font-semibold backdrop-blur-md hover:bg-white/85 dark:border-white/20 dark:bg-slate-900/50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Pass
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/50 bg-rose-950/60 p-3.5 text-sm text-rose-100 backdrop-blur-md">
          {error}
        </div>
      )}

      {loading ? (
        <p className="p-8 text-center text-sm text-slate-600 dark:text-white/75">
          Generating your pass...
        </p>
      ) : pass ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* QR Card */}
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200/70 bg-white/65 p-8 text-center shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-600/15 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-200">
              <QrCode className="h-3.5 w-3.5" />
              Valid for {pass.validFor}
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-md">
              <QRCodeCanvas value={pass.qrToken} size={210} level="M" />
            </div>

            <div>
              <p className="text-lg font-bold">
                {pass.student?.full_name || "Student"}
              </p>
              <p className="text-xs text-slate-600 dark:text-white/70">
                {pass.student?.email}
              </p>
            </div>
          </div>

          {/* Recent Boardings */}
          <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
            <h2 className="mb-4 text-base font-semibold">Recent Boardings</h2>
            {pass.recentBoardings?.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-white/70">
                No boarding scans recorded yet.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {pass.recentBoardings.map((b) => (
                  <li
                    key={b.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200/60 bg-white/60 px-3.5 py-2.5 text-xs dark:border-white/15 dark:bg-slate-900/40"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      <span className="font-semibold">
                        {b.buses?.bus_number || "Campus Bus"}
                      </span>
                    </div>
                    <span className="text-slate-600 dark:text-white/70">
                      {new Date(b.scanned_at).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
