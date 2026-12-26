import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Bell,
  Bus,
  LayoutDashboard,
  Map,
  MessageSquareWarning,
  Route,
  Users,
  UserPlus,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const adminNav = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/fleet-map", label: "Live Fleet Map", icon: Map },
  { to: "/admin/approvals", label: "User Approvals", icon: Users },
  { to: "/admin/drivers", label: "Drivers", icon: UserPlus },
  { to: "/admin/buses", label: "Buses", icon: Bus },
  { to: "/admin/routes", label: "Routes & Stops", icon: Route },
  { to: "/admin/complaints", label: "Complaints", icon: MessageSquareWarning },
  { to: "/admin/alerts", label: "Alerts & SOS", icon: Bell },
];

export default function DashboardLayout() {
  const { profile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div
      className="relative flex min-h-screen bg-cover bg-fixed bg-center bg-no-repeat text-slate-900 dark:text-white"
      style={{ backgroundImage: "url('/campus-bg.png')" }}
    >
      {/* Background tint overlay (adapts to light/dark mode) */}
      <div className="pointer-events-none fixed inset-0 bg-white/35 dark:bg-slate-950/50" />

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Frosted Glass Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform border-r border-slate-200/60 bg-white/60 backdrop-blur-md transition-transform dark:border-white/15 dark:bg-slate-900/45 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200/60 px-5 dark:border-white/15">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/30">
              <Bus className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">
                AJU Smart Transit
              </p>
              <p className="text-[11px] capitalize text-slate-600 dark:text-white/75">
                {profile?.role || "Admin"} Portal
              </p>
            </div>
          </div>
          <button className="lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-4">
          {adminNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                      : "text-slate-700 hover:bg-white/60 dark:text-white/85 dark:hover:bg-white/10"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 border-t border-slate-200/60 p-4 dark:border-white/15">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-500/15 dark:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/60 bg-white/60 px-4 backdrop-blur-md dark:border-white/15 dark:bg-slate-900/45 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-2 hover:bg-white/40 dark:hover:bg-white/10 lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Arka Jain University Logo Badge */}
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white/95 px-2.5 py-1 shadow-sm">
                <img
                  src="/aju-logo.png"
                  alt="Arka Jain University"
                  className="h-7 w-auto object-contain"
                />
              </div>
              <div className="hidden text-sm font-medium text-slate-700 dark:text-white/90 sm:block">
                Jamshedpur
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="rounded-xl border border-slate-300/60 bg-white/50 p-2 backdrop-blur-sm transition hover:bg-white/80 dark:border-white/20 dark:bg-white/10 dark:hover:bg-white/20"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold">
                {profile?.full_name || "Administrator"}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-white/75">
                {profile?.email}
              </p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
