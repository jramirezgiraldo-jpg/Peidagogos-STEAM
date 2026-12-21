-- Lectura del cupo SIN descontar (para comprobar antes de llamar a la IA).
-- El descuento sigue siendo consumir_cupo (atomico) y solo se invoca cuando la IA respondio bien.
-- No hay funcion para devolver cupo: no se puede abusar para obtener cupo infinito.
-- Ejecutar a mano en el SQL Editor de Supabase. Los limites deben coincidir con consumir_cupo (setup.sql).
create or replace function public.cupo_disponible(tipo text)
returns json
language plpgsql
stable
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
  es_pro boolean;
begin
  if uid is null then
    return json_build_object('ok', false, 'motivo', 'sin_sesion');
  end if;
  es_pro := exists (select 1 from planes_pro where user_id = uid and vence_el > now());
  if tipo = 'generar' then
    lim_docente := case when es_pro then 30 else 2 end;  lim_total := 600;
  elsif tipo = 'sugerir' then
    lim_docente := case when es_pro then 60 else 6 end;  lim_total := 1800;
  else
    return json_build_object('ok', false, 'motivo', 'tipo_invalido');
  end if;

  select coalesce(max(case when tipo = 'generar' then generaciones else sugerencias end), 0)
    into usado from uso_diario where user_id = uid and dia = hoy;
  if usado >= lim_docente then
    return json_build_object('ok', false, 'motivo', 'limite_docente', 'limite', lim_docente, 'pro', es_pro);
  end if;

  select coalesce(sum(case when tipo = 'generar' then generaciones else sugerencias end), 0)
    into total from uso_diario where dia = hoy;
  if total >= lim_total then
    return json_build_object('ok', false, 'motivo', 'limite_total');
  end if;

  return json_build_object('ok', true, 'usado', usado, 'limite', lim_docente, 'pro', es_pro);
end;
$$;

revoke all on function public.cupo_disponible(text) from public, anon;
grant execute on function public.cupo_disponible(text) to authenticated;
