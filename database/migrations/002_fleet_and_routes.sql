-- 2. BUSES
CREATE TABLE buses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bus_number TEXT UNIQUE NOT NULL,          -- e.g., 'AJU-01'
    registration_number TEXT UNIQUE NOT NULL, -- e.g., 'JH-05-XX-1234'
    model TEXT,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    status bus_status NOT NULL DEFAULT 'inactive',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. DRIVERS
CREATE TABLE drivers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID UNIQUE NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    license_number TEXT UNIQUE NOT NULL,
    license_expiry DATE NOT NULL,
    assigned_bus_id UUID REFERENCES buses(id) ON DELETE SET NULL,
    is_available BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. ROUTES
CREATE TABLE routes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    route_code TEXT UNIQUE NOT NULL, -- e.g., 'R-01'
    route_name TEXT NOT NULL,        -- e.g., 'Sakchi to AJU Campus'
    origin TEXT NOT NULL,
    destination TEXT NOT NULL DEFAULT 'Arka Jain University Campus',
    distance_km NUMERIC(6, 2),
    estimated_duration_mins INTEGER,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. STOPS
CREATE TABLE stops (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    stop_name TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    landmark TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. ROUTE_STOPS (Many-to-Many with order & timing)
CREATE TABLE route_stops (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    route_id UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
    stop_id UUID NOT NULL REFERENCES stops(id) ON DELETE CASCADE,
    stop_order INTEGER NOT NULL CHECK (stop_order > 0),
    scheduled_time TIME,
    UNIQUE (route_id, stop_id),
    UNIQUE (route_id, stop_order)
);

-- 7. STUDENT_TRANSPORT (Allocates students to buses, routes, and stops)
CREATE TABLE student_transport (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID UNIQUE NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    bus_id UUID REFERENCES buses(id) ON DELETE SET NULL,
    route_id UUID REFERENCES routes(id) ON DELETE SET NULL,
    pickup_stop_id UUID REFERENCES stops(id) ON DELETE SET NULL,
    drop_stop_id UUID REFERENCES stops(id) ON DELETE SET NULL,
    qr_code_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
    is_active BOOLEAN NOT NULL DEFAULT true,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_student_transport_bus ON student_transport(bus_id);
CREATE INDEX idx_student_transport_route ON student_transport(route_id);