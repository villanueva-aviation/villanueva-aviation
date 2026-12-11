-- Centro de mando, parte 3: avance de los tours (las rutas están en el código) y ajustes del fundador.
-- Solo el fundador lee y escribe. Ejecutar en Supabase Dashboard -> SQL Editor.

create table if not exists public.centro_tours (
  tramo_id text primary key check (char_length(tramo_id) between 1 and 60),
  volado_en date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.centro_ajustes (
  clave text primary key check (char_length(clave) between 1 and 60),
  valor text not null default '' check (char_length(valor) <= 500)
);

alter table public.centro_tours enable row level security;
alter table public.centro_ajustes enable row level security;

drop policy if exists "centro_tours: solo fundador" on public.centro_tours;
create policy "centro_tours: solo fundador" on public.centro_tours
  for all
  using (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com')
  with check (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com');

drop policy if exists "centro_ajustes: solo fundador" on public.centro_ajustes;
create policy "centro_ajustes: solo fundador" on public.centro_ajustes
  for all
  using (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com')
  with check (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com');
