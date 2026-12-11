-- Centro de mando: tours propios (IVAO HQ, divisiones, BeyondATC) y estado de IVAO por tramo.
-- Solo el fundador puede leer y escribir. Lo corre Erik en Supabase → SQL Editor.

create table if not exists public.centro_tours_propios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 1 and 80),
  origen text not null check (origen in ('ivao-hq', 'ivao-div', 'beyondatc', 'otro')),
  division text not null default '' check (char_length(division) <= 40),
  enlace text not null default '' check (char_length(enlace) <= 300),
  -- [{icao, lugar, paisId, lat, lon}, ...] ya resueltas al darlo de alta
  paradas jsonb not null check (jsonb_typeof(paradas) = 'array' and jsonb_array_length(paradas) between 2 and 100),
  -- una nota por tramo (texto, puede ir vacía)
  notas jsonb not null default '[]'::jsonb check (jsonb_typeof(notas) = 'array'),
  created_at timestamptz not null default now()
);

alter table public.centro_tours_propios enable row level security;
drop policy if exists "centro_tours_propios: solo fundador" on public.centro_tours_propios;
create policy "centro_tours_propios: solo fundador" on public.centro_tours_propios
  for all
  using (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com')
  with check (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com');

-- Estado de cada tramo volado; los tours fijos quedan en 'volado'.
alter table public.centro_tours
  add column if not exists estado text not null default 'volado'
  check (estado in ('volado', 'reportado', 'validado'));
