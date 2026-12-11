-- Centro de mando, parte 2: personas (CRM) y notas del fundador, y lectura de compras.
-- Solo el fundador lee y escribe. Ejecutar en Supabase Dashboard -> SQL Editor.

create table if not exists public.centro_personas (
  clave text primary key check (char_length(clave) between 1 and 200),
  nombre text not null default '' check (char_length(nombre) <= 120),
  etapa_manual text check (etapa_manual in ('interesado', 'agendada', 'cliente', 'inactivo')),
  pais text not null default '' check (char_length(pais) <= 200),
  avion text not null default '' check (char_length(avion) <= 200),
  nivel text not null default '' check (char_length(nivel) <= 200),
  objetivo text not null default '' check (char_length(objetivo) <= 200),
  origen text not null default 'manual' check (origen in ('manual', 'editado')),
  created_at timestamptz not null default now()
);

create table if not exists public.centro_notas (
  id uuid primary key default gen_random_uuid(),
  persona_clave text not null check (char_length(persona_clave) between 1 and 200),
  texto text not null check (char_length(texto) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists centro_notas_persona on public.centro_notas (persona_clave);

alter table public.centro_personas enable row level security;
alter table public.centro_notas enable row level security;

drop policy if exists "centro_personas: solo fundador" on public.centro_personas;
create policy "centro_personas: solo fundador" on public.centro_personas
  for all
  using (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com')
  with check (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com');

drop policy if exists "centro_notas: solo fundador" on public.centro_notas;
create policy "centro_notas: solo fundador" on public.centro_notas
  for all
  using (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com')
  with check (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com');

-- Para ver en la ficha si una persona compró el Contenido Exclusivo (solo lectura).
drop policy if exists "pagos: fundador lee todo" on public.pagos;
create policy "pagos: fundador lee todo" on public.pagos
  for select
  using (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com');
