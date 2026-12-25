import { Bus } from "lucide-react";

export default function BusSubmitButton({
  loading = false,
  label = "Sign In",
  loadingLabel = "Signing in...",
  icon: Icon,
  className = "",
  ...props
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-90 ${className}`}
      {...props}
    >
      {/* Animated road + bus when loading / submitted */}
      {loading && (
        <>
          {/* Subtle dashed road line */}
          <span className="pointer-events-none absolute inset-x-0 bottom-1.5 border-b border-dashed border-white/40" />
          {/* Moving bus from left to right */}
          <span className="animate-bus-drive pointer-events-none absolute left-0 flex items-center gap-1 text-white">
            <Bus className="h-5 w-5" />
          </span>
        </>
      )}

      {/* Button text & icon (fades out slightly while bus drives across) */}
      <span
        className={`relative z-10 flex items-center justify-center gap-2 transition-opacity duration-200 ${
          loading ? "opacity-25" : "opacity-100"
        }`}
      >
        {Icon && <Icon className="h-4 w-4" />}
        {loading ? loadingLabel : label}
      </span>
    </button>
  );
}
