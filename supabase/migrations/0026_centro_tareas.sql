-- Centro de mando del fundador (/admin/centro): sus tareas del día a día.
-- Solo el fundador lee y escribe. Ejecutar en Supabase Dashboard -> SQL Editor.

create table if not exists public.centro_tareas (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (char_length(titulo) between 1 and 200),
  fecha date,
  area text not null default 'Redes' check (area in ('Redes', 'Grabar', 'Vuelo', 'Sitio', 'Clientes')),
  estado text not null default 'por_hacer' check (estado in ('por_hacer', 'en_curso', 'hecho')),
  hecho_en date,
  nota text not null default '' check (char_length(nota) <= 2000),
  enlace text not null default '' check (char_length(enlace) <= 500),
  persona_clave text check (char_length(persona_clave) <= 200),
  orden int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.centro_tareas enable row level security;

drop policy if exists "centro_tareas: solo fundador" on public.centro_tareas;
create policy "centro_tareas: solo fundador" on public.centro_tareas
  for all
  using (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com')
  with check (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com');
