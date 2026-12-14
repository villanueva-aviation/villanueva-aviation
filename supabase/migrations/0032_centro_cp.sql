-- Centro de mando: estudio para el examen Commercial Pilot de IVAO.
-- El contenido (lecciones y preguntas) vive aquí y no en el código, porque el repositorio es público.
-- Solo el fundador puede leer y escribir. Lo corre Erik en Supabase → SQL Editor.

create table if not exists public.centro_cp_lecciones (
  id text primary key,
  modulo text not null,
  orden int not null,
  titulo text not null,
  minutos int not null default 5,
  bloques jsonb not null check (jsonb_typeof(bloques) = 'array')
);

create table if not exists public.centro_cp_preguntas (
  id text primary key,
  leccion text not null references public.centro_cp_lecciones(id) on delete cascade,
  modulo text not null,
  pregunta text not null,
  opciones jsonb not null check (jsonb_typeof(opciones) = 'array' and jsonb_array_length(opciones) between 3 and 5),
  correcta int not null check (correcta >= 0 and correcta < 5),
  explicacion text not null default ''
);

create table if not exists public.centro_cp_avance (
  leccion text primary key references public.centro_cp_lecciones(id) on delete cascade,
  terminada_en timestamptz not null default now()
);

create table if not exists public.centro_cp_intentos (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('modulo', 'final')),
  modulo text,
  correctas int not null,
  total int not null,
  puntaje int not null,
  oficial int not null,
  segundos int not null default 0,
  fallados jsonb not null default '[]'::jsonb,
  creado_en timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['centro_cp_lecciones', 'centro_cp_preguntas', 'centro_cp_avance', 'centro_cp_intentos'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%s: solo fundador" on public.%I', t, t);
    execute format($p$create policy "%s: solo fundador" on public.%I for all
      using (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com')
      with check (auth.jwt() ->> 'email' = 'villanuevaaviation@gmail.com')$p$, t, t);
  end loop;
end $$;
