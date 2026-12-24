-- Add 'dispatcher' to the existing user_role ENUM
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'dispatcher';

-- Update helper policies so dispatchers can view fleet & trips alongside admins
CREATE POLICY "Dispatchers view all buses" ON buses
    FOR SELECT USING (public.get_user_role() = 'dispatcher');

CREATE POLICY "Dispatchers view all drivers" ON drivers
    FOR SELECT USING (public.get_user_role() = 'dispatcher');

CREATE POLICY "Dispatchers view all trips" ON trips
    FOR SELECT USING (public.get_user_role() = 'dispatcher');

CREATE POLICY "Dispatchers view all bus locations" ON bus_locations
    FOR SELECT USING (public.get_user_role() = 'dispatcher');

CREATE POLICY "Dispatchers view emergency alerts" ON emergency_alerts
    FOR SELECT USING (public.get_user_role() = 'dispatcher');