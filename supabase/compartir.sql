-- Peidagogos STEAM: compartir una actividad con la clase (enlace + QR).
-- Se pega una sola vez en Supabase > SQL Editor > Run (después de setup.sql).

create table if not exists public.actividades_compartidas (
  codigo text primary key,
  user_id uuid not null references auth.users on delete cascade,
  titulo text not null,
  html text not null,
  activa boolean not null default true,
  creada timestamptz not null default now()
);
create index if not exists actividades_compartidas_user on public.actividades_compartidas (user_id, activa);

-- Sin políticas: nadie lee ni escribe la tabla directo; todo pasa por las funciones de abajo.
alter table public.actividades_compartidas enable row level security;

-- Cuántas actividades puede tener compartidas a la vez cada docente.
--   Solo Plan Pro (los gratis reciben 'solo_pro') · tope: 30 a la vez
create or replace function public.compartir_actividad(p_titulo text, p_html text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  es_pro boolean;
  tope int;
  activas int;
  nuevo text;
  alfabeto text := 'abcdefghjkmnpqrstuvwxyz23456789';
  i int;
begin
  if uid is null then
    return json_build_object('ok', false, 'motivo', 'sin_sesion');
  end if;
  if p_html is null or length(p_html) < 50 or length(p_html) > 190000 then
    return json_build_object('ok', false, 'motivo', 'html_invalido');
  end if;

  es_pro := exists (select 1 from planes_pro where user_id = uid and vence_el > now());
  -- Compartir con la clase es solo del Plan Pro.
  if not es_pro then
    return json_build_object('ok', false, 'motivo', 'solo_pro');
  end if;
  tope := 30;
  select count(*) into activas from actividades_compartidas where user_id = uid and activa;
  if activas >= tope then
    return json_build_object('ok', false, 'motivo', 'limite_compartidas', 'limite', tope, 'pro', es_pro);
  end if;

  -- Código corto de 7 caracteres, sin letras que se confunden (0/o, 1/l/i).
  loop
    nuevo := '';
    for i in 1..7 loop
      nuevo := nuevo || substr(alfabeto, 1 + floor(random() * length(alfabeto))::int, 1);
    end loop;
    exit when not exists (select 1 from actividades_compartidas where codigo = nuevo);
  end loop;

  insert into actividades_compartidas (codigo, user_id, titulo, html)
  values (nuevo, uid, left(coalesce(nullif(trim(p_titulo), ''), 'Actividad'), 120), p_html);

  return json_build_object('ok', true, 'codigo', nuevo, 'activas', activas + 1, 'limite', tope, 'pro', es_pro);
end;
$$;

-- Lista de las actividades compartidas del docente (sin el HTML).
create or replace function public.mis_compartidas()
returns json
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(json_agg(t order by t.creada desc), '[]'::json)
  from (
    select codigo, titulo, creada from actividades_compartidas
    where user_id = auth.uid() and activa
  ) t;
$$;

-- El docente deja de compartir una actividad (libera el cupo).
create or replace function public.dejar_de_compartir(p_codigo text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update actividades_compartidas set activa = false
   where codigo = p_codigo and user_id = auth.uid();
  return found;
end;
$$;

-- Lo usa el servidor para mostrar la actividad a los estudiantes (sin cuenta).
create or replace function public.obtener_compartida(p_codigo text)
returns json
language sql
security definer
set search_path = public
stable
as $$
  select json_build_object('titulo', titulo, 'html', html)
  from actividades_compartidas where codigo = p_codigo and activa;
$$;

revoke all on function public.compartir_actividad(text, text) from public, anon;
revoke all on function public.mis_compartidas() from public, anon;
revoke all on function public.dejar_de_compartir(text) from public, anon;
revoke all on function public.obtener_compartida(text) from public;
grant execute on function public.compartir_actividad(text, text) to authenticated;
grant execute on function public.mis_compartidas() to authenticated;
grant execute on function public.dejar_de_compartir(text) to authenticated;
grant execute on function public.obtener_compartida(text) to anon, authenticated;
