-- Reportes de problemas (bugs) que mandan los cadetes desde /reportar-problema.
-- El fundador los ve en /admin/reportes y los marca como resueltos.
-- Ejecutar en Supabase Dashboard -> SQL Editor.

create table if not exists public.reportes_problema (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  pagina text check (char_length(pagina) <= 200),
  descripcion text not null check (char_length(descripcion) between 10 and 2000),
  navegador text check (char_length(navegador) <= 400),
  estado text not null default 'abierto' check (estado in ('abierto', 'resuelto')),
  created_at timestamptz not null default now(),
  resuelto_at timestamptz
);

alter table public.reportes_problema enable row level security;

-- El cadete solo manda reportes a su nombre, y siempre abiertos.
drop policy if exists "reportes_problema: insertar propio" on public.reportes_problema;
create policy "reportes_problema: insertar propio" on public.reportes_problema
  for insert
  with check (auth.uid() = user_id and estado = 'abierto' and resuelto_at is null);

drop policy if exists "reportes_problema: fundador lee todo" on public.reportes_problema;
create policy "reportes_problema: fundador lee todo" on public.reportes_problema
  for select
  using (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com');

drop policy if exists "reportes_problema: fundador actualiza" on public.reportes_problema;
create policy "reportes_problema: fundador actualiza" on public.reportes_problema
  for update
  using (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com');
