import { QrCode } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function StudentProfile() {
  const { profile } = useAuth();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold drop-shadow-sm">Profile & QR Pass</h1>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-white/65 p-6 shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          <h2 className="text-base font-semibold">Student Details</h2>
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-slate-500 dark:text-white/60">Name:</span>{" "}
              {profile?.full_name}
            </p>
            <p>
              <span className="text-slate-500 dark:text-white/60">Email:</span>{" "}
              {profile?.email}
            </p>
            <p>
              <span className="text-slate-500 dark:text-white/60">
                University ID:
              </span>{" "}
              {profile?.university_id || "—"}
            </p>
            <p>
              <span className="text-slate-500 dark:text-white/60">Phone:</span>{" "}
              {profile?.phone || "—"}
            </p>
            <p className="capitalize">
              <span className="text-slate-500 dark:text-white/60">Status:</span>{" "}
              {profile?.approval_status}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white/65 p-6 text-center shadow-lg backdrop-blur-md dark:border-white/20 dark:bg-slate-900/40">
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/90 text-slate-900 shadow-sm">
            <QrCode className="h-14 w-14" />
          </div>
          <p className="mt-4 text-sm font-semibold">QR Attendance Pass</p>
          <p className="mt-1 text-xs text-slate-600 dark:text-white/75">
            Live QR generation & driver camera scanning will be enabled in Phase
            6.
          </p>
        </div>
      </div>
    </div>
  );
}
