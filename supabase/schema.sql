-- Routes table
create table if not exists public.routes (
  id uuid primary key,
  name text not null,
  departure text not null,
  arrival text not null,
  distance_km integer not null,
  duration_minutes integer not null,
  base_price integer not null,
  frequency text not null,
  description text not null,
  image_key text not null default 'ferry-1'
);

-- Boats table
create table if not exists public.boats (
  id uuid primary key,
  name text not null,
  type text not null,
  capacity integer not null,
  amenities jsonb not null default '[]',
  status text not null default 'operational'
);

-- Join table for routes and boats
create table if not exists public.route_boats (
  route_id uuid not null references public.routes(id) on delete cascade,
  boat_id uuid not null references public.boats(id) on delete cascade,
  primary key(route_id, boat_id)
);

-- Schedules per route
create table if not exists public.route_schedules (
  route_id uuid not null references public.routes(id) on delete cascade,
  time text not null,
  available_seats integer not null,
  primary key(route_id, time)
);

-- Payments table
create table if not exists public.payments (
  id uuid primary key,
  booking_reference text not null,
  customer_name text not null,
  route_id uuid not null references public.routes(id) on delete restrict,
  amount integer not null,
  method text not null,
  card_last4 text,
  upi_id text,
  status text not null,
  created_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_routes_departure on public.routes(departure);
create index if not exists idx_routes_arrival on public.routes(arrival);
