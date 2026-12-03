-- JourneyPlay unified schema (auth + travel + hotels + cabs + OTT + local guide)

CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'traveler',
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  failed_attempts INT NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS otp_codes (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  attempts INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transport_schedules (
  id BIGSERIAL PRIMARY KEY,
  transport_type TEXT NOT NULL DEFAULT 'train',
  operator_name TEXT,
  operator_code TEXT,
  vehicle_number TEXT,
  vehicle_name TEXT,
  origin_code TEXT NOT NULL,
  origin_name TEXT NOT NULL,
  destination_code TEXT NOT NULL,
  destination_name TEXT NOT NULL,
  departure_time TIMESTAMPTZ NOT NULL,
  arrival_time TIMESTAMPTZ NOT NULL,
  duration_minutes INT NOT NULL,
  days_of_operation TEXT[] NOT NULL DEFAULT ARRAY['monday','tuesday','wednesday','thursday','friday','saturday','sunday'],
  class_types JSONB NOT NULL DEFAULT '{}'::jsonb,
  base_fare NUMERIC NOT NULL,
  available_seats INT NOT NULL DEFAULT 0,
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_schedules_route ON transport_schedules (origin_code, destination_code, transport_type);

CREATE TABLE IF NOT EXISTS hotel_suggestions (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT,
  city TEXT,
  station_code TEXT,
  airport_code TEXT,
  distance_km NUMERIC NOT NULL DEFAULT 0,
  rating NUMERIC NOT NULL DEFAULT 0,
  price_per_night NUMERIC NOT NULL,
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  check_in_time TEXT NOT NULL DEFAULT '13:00',
  check_out_time TEXT NOT NULL DEFAULT '11:00',
  accepts_late_arrival BOOLEAN NOT NULL DEFAULT TRUE,
  description TEXT,
  room_types JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hotels_station ON hotel_suggestions (station_code);

CREATE TABLE IF NOT EXISTS travel_bookings (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  schedule_id BIGINT NOT NULL REFERENCES transport_schedules(id),
  journey_date DATE NOT NULL,
  class_type TEXT NOT NULL,
  passengers JSONB NOT NULL,
  contact_phone TEXT,
  contact_email TEXT,
  cab_consent BOOLEAN NOT NULL DEFAULT FALSE,
  cab_pickup_location TEXT,
  cab_drop_location TEXT,
  total_amount NUMERIC NOT NULL,
  fare JSONB,
  status TEXT NOT NULL DEFAULT 'pending',
  payment_status TEXT NOT NULL DEFAULT 'pending',
  pnr TEXT,
  hotel_booking_id BIGINT,
  cab_booking_id BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_user ON travel_bookings (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS hotel_bookings (
  id BIGSERIAL PRIMARY KEY,
  travel_booking_id BIGINT NOT NULL REFERENCES travel_bookings(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  hotel_id BIGINT NOT NULL REFERENCES hotel_suggestions(id),
  hotel_name TEXT NOT NULL,
  hotel_snapshot JSONB NOT NULL,
  room_type JSONB NOT NULL,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  guests INT NOT NULL DEFAULT 1,
  rooms INT NOT NULL DEFAULT 1,
  nights INT NOT NULL DEFAULT 1,
  total_amount NUMERIC NOT NULL,
  contact_phone TEXT,
  contact_email TEXT,
  reference TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'confirmed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cab_bookings (
  id BIGSERIAL PRIMARY KEY,
  travel_booking_id BIGINT NOT NULL REFERENCES travel_bookings(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'consented',
  pickup_location TEXT NOT NULL,
  drop_location TEXT NOT NULL,
  pickup_time TIMESTAMPTZ NOT NULL,
  estimated_fare NUMERIC NOT NULL,
  actual_fare NUMERIC,
  provider TEXT,
  provider_booking_id TEXT,
  driver_details JSONB,
  fare_estimate JSONB,
  consent_given_at TIMESTAMPTZ,
  confirmed_at TIMESTAMPTZ,
  driver_assigned_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cab_booking ON cab_bookings (travel_booking_id);

CREATE TABLE IF NOT EXISTS ott_bundles (
  id BIGSERIAL PRIMARY KEY,
  travel_booking_id BIGINT NOT NULL REFERENCES travel_bookings(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  bundle_type TEXT NOT NULL,
  content_pack TEXT NOT NULL,
  duration_minutes INT NOT NULL,
  price NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  started_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ott_booking ON ott_bundles (travel_booking_id);

CREATE TABLE IF NOT EXISTS local_recommendations (
  id BIGSERIAL PRIMARY KEY,
  destination TEXT NOT NULL,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  address TEXT,
  rating NUMERIC NOT NULL DEFAULT 0,
  price_level TEXT,
  opening_hours TEXT,
  distance_from_station NUMERIC NOT NULL DEFAULT 0,
  tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  image_url TEXT
);

CREATE INDEX IF NOT EXISTS idx_local_destination ON local_recommendations (destination);

CREATE TABLE IF NOT EXISTS saved_places (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  booking_id BIGINT NOT NULL REFERENCES travel_bookings(id) ON DELETE CASCADE,
  place_id BIGINT NOT NULL REFERENCES local_recommendations(id) ON DELETE CASCADE,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, booking_id, place_id)
);
