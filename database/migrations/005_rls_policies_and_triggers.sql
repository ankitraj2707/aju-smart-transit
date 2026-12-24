-- Helper function to check current user's role safely
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS user_role AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Trigger to auto-update updated_at columns
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_buses_updated_at BEFORE UPDATE ON buses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_drivers_updated_at BEFORE UPDATE ON drivers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_routes_updated_at BEFORE UPDATE ON routes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_trips_updated_at BEFORE UPDATE ON trips FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_complaints_updated_at BEFORE UPDATE ON complaints FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS on all 16 tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE route_stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_transport ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE bus_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE gps_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- PROFILES Policies
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id OR public.get_user_role() = 'admin');

CREATE POLICY "Users can update own safe fields" ON profiles
    FOR UPDATE USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id AND role = (SELECT role FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can manage all profiles" ON profiles
    FOR ALL USING (public.get_user_role() = 'admin');

-- STUDENT_TRANSPORT Policies
CREATE POLICY "Students see own transport" ON student_transport
    FOR SELECT USING (student_id = auth.uid() OR public.get_user_role() = 'admin');

CREATE POLICY "Admins manage student transport" ON student_transport
    FOR ALL USING (public.get_user_role() = 'admin');

-- BUS_LOCATIONS Policies (Strict scoping)
CREATE POLICY "Admins view all bus locations" ON bus_locations
    FOR SELECT USING (public.get_user_role() = 'admin');

CREATE POLICY "Students view assigned bus location" ON bus_locations
    FOR SELECT USING (
        bus_id IN (SELECT bus_id FROM student_transport WHERE student_id = auth.uid() AND is_active = true)
    );

CREATE POLICY "Drivers insert own bus location" ON bus_locations
    FOR INSERT WITH CHECK (
        public.get_user_role() = 'driver' AND
        bus_id IN (SELECT assigned_bus_id FROM drivers WHERE profile_id = auth.uid())
    );

-- NOTIFICATIONS Policies
CREATE POLICY "Users view own notifications" ON notifications
    FOR SELECT USING (user_id = auth.uid() OR public.get_user_role() = 'admin');

-- COMPLAINTS Policies
CREATE POLICY "Students manage own complaints" ON complaints
    FOR ALL USING (student_id = auth.uid() OR public.get_user_role() = 'admin');

-- PUBLIC CATALOG READ (Authenticated users can read routes/stops)
CREATE POLICY "Auth users read routes" ON routes FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Auth users read stops" ON stops FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Auth users read route_stops" ON route_stops FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins manage routes" ON routes FOR ALL USING (public.get_user_role() = 'admin');
CREATE POLICY "Admins manage stops" ON stops FOR ALL USING (public.get_user_role() = 'admin');
CREATE POLICY "Admins manage route_stops" ON route_stops FOR ALL USING (public.get_user_role() = 'admin');

-- Admin-only operational tables
CREATE POLICY "Admins manage buses" ON buses FOR ALL USING (public.get_user_role() = 'admin');
CREATE POLICY "Admins manage drivers" ON drivers FOR ALL USING (public.get_user_role() = 'admin');
CREATE POLICY "Admins manage gps_devices" ON gps_devices FOR ALL USING (public.get_user_role() = 'admin');
CREATE POLICY "Admins manage maintenance" ON maintenance FOR ALL USING (public.get_user_role() = 'admin');
CREATE POLICY "Admins manage audit_logs" ON audit_logs FOR ALL USING (public.get_user_role() = 'admin');
CREATE POLICY "Admins manage emergency_alerts" ON emergency_alerts FOR ALL USING (public.get_user_role() = 'admin');
CREATE POLICY "Admins manage trips" ON trips FOR ALL USING (public.get_user_role() = 'admin');
CREATE POLICY "Admins manage attendance" ON attendance FOR ALL USING (public.get_user_role() = 'admin');