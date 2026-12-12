-- Respuesta del fundador dentro de la cuenta del cadete + contacto opcional (WhatsApp o Discord).
-- Ejecutar en Supabase Dashboard -> SQL Editor.

alter table public.reservas
  add column if not exists respuesta text check (respuesta is null or char_length(respuesta) <= 1500),
  add column if not exists respuesta_en timestamptz,
  add column if not exists respuesta_leida_en timestamptz,
  add column if not exists contacto text check (contacto is null or char_length(contacto) <= 120);

-- Al crear una solicitud, nadie más que el fundador puede traer una respuesta ya escrita.
create or replace function public.reservas_estado_inicial()
returns trigger
language plpgsql
as $$
begin
  if coalesce(auth.jwt() ->> 'email', '') <> 'villanuevaaviation@gmail.com' then
    new.estado := 'pendiente';
    new.motivo_revision := null;
    new.respuesta := null;
    new.respuesta_en := null;
    new.respuesta_leida_en := null;
  end if;
  return new;
end;
$$;

-- El cadete no puede editar sus reservas; solo marcar como leída la respuesta de una suya.
create or replace function public.marcar_respuesta_leida(p_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.reservas
     set respuesta_leida_en = now()
   where id = p_id and user_id = auth.uid() and respuesta is not null and respuesta_leida_en is null;
$$;

revoke all on function public.marcar_respuesta_leida(uuid) from public, anon;
grant execute on function public.marcar_respuesta_leida(uuid) to authenticated;
