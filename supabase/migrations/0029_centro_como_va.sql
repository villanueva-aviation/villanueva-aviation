-- Centro de mando: «Cómo va» y textos de redes.
-- 1) Las tareas guardan sus textos por red y el nombre base del ?ref= de la publicación.
-- 2) centro_registros: cuentas nuevas por día (hora de México) y por ?ref=. Solo conteos, nunca correos,
--    y solo responde al fundador.
-- Ejecutar en Supabase Dashboard -> SQL Editor.

alter table public.centro_tareas
  add column if not exists textos jsonb not null default '{}'::jsonb,
  add column if not exists ref text check (ref is null or ref ~ '^[a-z0-9-]{1,40}$');

create or replace function public.centro_registros(desde date, hasta date)
returns table (dia date, ref text, cuentas int)
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.jwt() ->> 'email', '') <> 'villanuevaaviation@gmail.com' then
    raise exception 'solo el fundador';
  end if;
  return query
    select (u.created_at at time zone 'America/Mexico_City')::date as dia,
           nullif(u.raw_user_meta_data ->> 'ref', '') as ref,
           count(*)::int as cuentas
    from auth.users u
    where (u.created_at at time zone 'America/Mexico_City')::date between desde and hasta
    group by 1, 2;
end;
$$;

revoke all on function public.centro_registros(date, date) from public, anon;
grant execute on function public.centro_registros(date, date) to authenticated;
