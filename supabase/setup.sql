-- Peidagogos STEAM: registro obligatorio y límite diario de uso de la IA.
-- Se pega una sola vez en Supabase > SQL Editor > Run.

-- Cuántas veces usó cada docente la IA cada día (hora de Bogotá).
create table if not exists public.uso_diario (
  user_id uuid not null references auth.users on delete cascade,
  dia date not null,
  generaciones int not null default 0,
  sugerencias int not null default 0,
  primary key (user_id, dia)
);

alter table public.uso_diario enable row level security;

drop policy if exists "cada docente ve su uso" on public.uso_diario;
create policy "cada docente ve su uso" on public.uso_diario
  for select using (auth.uid() = user_id);

-- Descuenta un cupo si queda. Límites:
--   por docente al día: 5 actividades y 15 sugerencias de palabras clave
--   para toda la página al día: 300 actividades y 900 sugerencias
create or replace function public.consumir_cupo(tipo text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  hoy date := (now() at time zone 'America/Bogota')::date;
  lim_docente int;
  lim_total int;
  usado int;
  total int;
begin
  if uid is null then
    return json_build_object('ok', false, 'motivo', 'sin_sesion');
  end if;
  if tipo = 'generar' then
    lim_docente := 5;  lim_total := 300;
  elsif tipo = 'sugerir' then
    lim_docente := 15; lim_total := 900;
  else
    return json_build_object('ok', false, 'motivo', 'tipo_invalido');
  end if;

  insert into uso_diario (user_id, dia) values (uid, hoy) on conflict do nothing;

  select case when tipo = 'generar' then generaciones else sugerencias end
    into usado from uso_diario where user_id = uid and dia = hoy for update;
  if usado >= lim_docente then
    return json_build_object('ok', false, 'motivo', 'limite_docente', 'limite', lim_docente);
  end if;

  select coalesce(sum(case when tipo = 'generar' then generaciones else sugerencias end), 0)
    into total from uso_diario where dia = hoy;
  if total >= lim_total then
    return json_build_object('ok', false, 'motivo', 'limite_total');
  end if;

  update uso_diario
     set generaciones = generaciones + (case when tipo = 'generar' then 1 else 0 end),
         sugerencias  = sugerencias  + (case when tipo = 'sugerir' then 1 else 0 end)
   where user_id = uid and dia = hoy;

  return json_build_object('ok', true, 'usado', usado + 1, 'limite', lim_docente);
end;
$$;

-- (Sin función para devolver cupos: el docente podría llamarla a mano y saltarse el límite.)
drop function if exists public.devolver_cupo(text);

revoke all on function public.consumir_cupo(text) from public, anon;
grant execute on function public.consumir_cupo(text) to authenticated;
