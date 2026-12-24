import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { Camera, CheckCircle2, XCircle } from "lucide-react";
import api from "../../services/api";

export default function DriverScannerPage() {
  const [recentScans, setRecentScans] = useState([]);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', text: string }
  const isProcessingRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    api
      .get("/attendance/history")
      .then((res) => {
        if (isMounted) setRecentScans(res.data.data || []);
      })
      .catch(() => {});

    const scanner = new Html5QrcodeScanner(
      "aju-qr-reader",
      { fps: 10, qrbox: { width: 240, height: 240 } },
      false,
    );

    scanner.render(
      async (decodedText) => {
        if (isProcessingRef.current) return;
        isProcessingRef.current = true;
        setStatus(null);

        try {
          const res = await api.post("/attendance/scan", {
            qr_token: decodedText,
          });
          setStatus({
            type: "success",
            text: res.data.message || "Student boarded!",
          });
          setRecentScans((prev) => [
            {
              id: res.data.data.id,
              scanned_at: res.data.data.scanned_at,
              profiles: res.data.data.student,
            },
            ...prev,
          ]);
        } catch (err) {
          setStatus({
            type: "error",
            text:
              err.response?.data?.message || "Invalid or duplicate QR pass.",
          });
        } finally {
          setTimeout(() => {
            isProcessingRef.current = false;
          }, 1800);
        }
      },
      () => {
        // Ignore continuous frame-decode misses
      },
    );

    return () => {
      isMounted = false;
      scanner.clear().catch(() => {});
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold drop-shadow-sm">Scan Boarding QR</h1>
        <p className="text-sm text-slate-700 dark:text-white/80">
          Point the camera at a student&apos;s digital bus pass to mark
          attendance
        </p>
      </div>

      {status && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-sm backdrop-blur-md ${
            status.type === "success"
              ? "border-emerald-400/50 bg-emerald-950/55 text-emerald-100"
              : "border-rose-400/50 bg-rose-950/60 text-rose-100"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0" />
          )}
          {status.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Camera Scanner Box */}
        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          <div className="mb-3 flex items-center gap-2">
            <Camera className="h-5 w-5 text-blue-500" />
            <h2 className="text-base font-semibold">Live Camera Scanner</h2>
          </div>
          <div id="aju-qr-reader" className="overflow-hidden rounded-xl" />
        </div>

        {/* Scanned Students Log */}
        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          <h2 className="mb-4 text-base font-semibold">Recent Scans</h2>
          {recentScans.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-white/70">
              No scans yet.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {recentScans.map((scan) => (
                <li
                  key={scan.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/60 bg-white/60 px-3.5 py-2.5 text-xs dark:border-white/15 dark:bg-slate-900/40"
                >
                  <div>
                    <p className="font-semibold">
                      {scan.profiles?.full_name || "Student"}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-white/65">
                      {scan.profiles?.email}
                    </p>
                  </div>
                  <span className="text-slate-600 dark:text-white/70">
                    {new Date(scan.scanned_at).toLocaleTimeString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
