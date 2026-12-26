import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import StudentLayout from "./layouts/StudentLayout";
import DriverLayout from "./layouts/DriverLayout";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AdminOverview from "./dashboards/admin/AdminOverview";
import FleetMapPage from "./dashboards/admin/FleetMapPage";
import ApprovalsPage from "./dashboards/admin/ApprovalsPage";
import DriversPage from "./dashboards/admin/DriversPage";
import BusesPage from "./dashboards/admin/BusesPage";
import RoutesPage from "./dashboards/admin/RoutesPage";
import AdminComplaintsPage from "./dashboards/admin/AdminComplaintsPage";
import AdminAlertsPage from "./dashboards/admin/AdminAlertsPage";
import StudentOverview from "./dashboards/student/StudentOverview";
import StudentLiveMap from "./dashboards/student/StudentLiveMap";
import StudentPassPage from "./dashboards/student/StudentPassPage";
import StudentComplaints from "./dashboards/student/StudentComplaints";
import StudentNotifications from "./dashboards/student/StudentNotifications";
import StudentProfile from "./dashboards/student/StudentProfile";
import DriverOverview from "./dashboards/driver/DriverOverview";
import DriverMapPage from "./dashboards/driver/DriverMapPage";
import DriverScannerPage from "./dashboards/driver/DriverScannerPage";
import DriverHistoryPage from "./dashboards/driver/DriverHistoryPage";
import DriverAlertsPage from "./dashboards/driver/DriverAlertsPage";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Admin & Dispatcher Dashboard */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={["admin", "dispatcher"]}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminOverview />} />
              <Route path="fleet-map" element={<FleetMapPage />} />
              <Route path="approvals" element={<ApprovalsPage />} />
              <Route path="drivers" element={<DriversPage />} />
              <Route path="buses" element={<BusesPage />} />
              <Route path="routes" element={<RoutesPage />} />
              <Route path="complaints" element={<AdminComplaintsPage />} />
              <Route path="alerts" element={<AdminAlertsPage />} />
            </Route>

            {/* Student Dashboard */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <StudentLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentOverview />} />
              <Route path="live-map" element={<StudentLiveMap />} />
              <Route path="pass" element={<StudentPassPage />} />
              <Route path="complaints" element={<StudentComplaints />} />
              <Route path="notifications" element={<StudentNotifications />} />
              <Route path="profile" element={<StudentProfile />} />
            </Route>

            {/* Driver Dashboard */}
            <Route
              path="/driver"
              element={
                <ProtectedRoute allowedRoles={["driver"]}>
                  <DriverLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DriverOverview />} />
              <Route path="map" element={<DriverMapPage />} />
              <Route path="scan" element={<DriverScannerPage />} />
              <Route path="history" element={<DriverHistoryPage />} />
              <Route path="alerts" element={<DriverAlertsPage />} />
            </Route>

            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
