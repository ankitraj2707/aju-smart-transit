-- 8. TRIPS
CREATE TABLE trips (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bus_id UUID NOT NULL REFERENCES buses(id) ON DELETE CASCADE,
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    route_id UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
    status trip_status NOT NULL DEFAULT 'scheduled',
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    delay_minutes INTEGER NOT NULL DEFAULT 0,
    delay_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_trips_bus_status ON trips(bus_id, status);
CREATE INDEX idx_trips_driver_status ON trips(driver_id, status);

-- 9. BUS_LOCATIONS (Live & Historical GPS Coordinates)
CREATE TABLE bus_locations (
    id BIGSERIAL PRIMARY KEY,
    bus_id UUID NOT NULL REFERENCES buses(id) ON DELETE CASCADE,
    trip_id UUID REFERENCES trips(id) ON DELETE SET NULL,
    source TEXT NOT NULL CHECK (source IN ('driver_app', 'hardware_gps')),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    speed NUMERIC(5, 2) DEFAULT 0,
    heading NUMERIC(5, 2) DEFAULT 0,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_bus_locations_bus_time ON bus_locations(bus_id, recorded_at DESC);
CREATE INDEX idx_bus_locations_trip ON bus_locations(trip_id);

-- 10. GPS_DEVICES (Dedicated Hardware GPS Units)
CREATE TABLE gps_devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_imei TEXT UNIQUE NOT NULL,
    bus_id UUID UNIQUE REFERENCES buses(id) ON DELETE SET NULL,
    api_key_hash TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_ping_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);