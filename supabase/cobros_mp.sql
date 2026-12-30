-- Cobros de Mercado Pago ya procesados (idempotencia) y extensión del Plan Pro.
-- NO se ejecuta solo: pegar en el editor SQL de Supabase cuando Juan Felipe lo autorice.
create table if not exists public.cobros_mp (
  cobro_id text primary key,
  preapproval_id text not null,
  user_id uuid not null references auth.users on delete cascade,
  pago_id text,
  monto numeric,
  moneda text,
  estado_pago text,
  vence_nuevo timestamptz,
  procesado_el timestamptz not null default now()
);
alter table public.cobros_mp enable row level security;
revoke all on public.cobros_mp from anon, authenticated;

alter table public.planes_pro add column if not exists estado_mp text;

create or replace function public.registrar_cobro_mp(
  p_cobro_id text, p_preapproval_id text, p_user_id uuid, p_pago_id text,
  p_monto numeric, p_moneda text, p_estado_pago text, p_fecha_cobro timestamptz
) returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  nuevo_vence timestamptz;
  insertado int;
begin
  nuevo_vence := p_fecha_cobro + interval '1 month 3 days';
  insert into cobros_mp (cobro_id, preapproval_id, user_id, pago_id, monto, moneda, estado_pago, vence_nuevo)
  values (p_cobro_id, p_preapproval_id, p_user_id, p_pago_id, p_monto, p_moneda, p_estado_pago, nuevo_vence)
  on conflict (cobro_id) do nothing;
  get diagnostics insertado = row_count;
  if insertado = 0 then
    return json_build_object('nuevo', false, 'vence_el', (select vence_el from planes_pro where user_id = p_user_id));
  end if;
  insert into planes_pro (user_id, vence_el, suscripcion_mp, estado_mp, actualizado)
  values (p_user_id, nuevo_vence, p_preapproval_id, 'authorized', now())
  on conflict (user_id) do update
    set vence_el = greatest(planes_pro.vence_el, excluded.vence_el),
        suscripcion_mp = excluded.suscripcion_mp,
        estado_mp = 'authorized',
        actualizado = now();
  return json_build_object('nuevo', true, 'vence_el', (select vence_el from planes_pro where user_id = p_user_id));
end;
$$;
revoke execute on function public.registrar_cobro_mp(text, text, uuid, text, numeric, text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.registrar_cobro_mp(text, text, uuid, text, numeric, text, text, timestamptz) to service_role;
