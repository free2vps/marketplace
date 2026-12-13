-- Khusus database dummy yang memakai seed toko contoh. Semua perubahan ROLLBACK.
-- Mensimulasikan identitas JWT di PostgreSQL: ini bukan tes login Auth atau UI.
begin;
do $$
declare
  s uuid; owner_user uuid; admin_user uuid; payment uuid;
  blocked boolean := false; approved boolean;
begin
  select id,owner_id into s,owner_user from public.stores where slug='butik-tenun-samawa';
  select owner_id into admin_user from public.stores where slug='dapur-ayam-taliwang-bu-ratna';
  if s is null or owner_user is null or admin_user is null then raise exception 'Fixture tidak ada'; end if;
  insert into public.admins(id,name) values (admin_user,'Admin uji rollback') on conflict (id) do nothing;
  perform set_config('request.jwt.claim.sub', owner_user::text, true);
  payment := public.submit_premium_payment(s,1,owner_user::text || '/uji-bukti.jpg');
  if (select amount from public.manual_payments where id=payment) <> public.setting_num('plan.premium_price_month',25000) then
    raise exception 'Harga salah';
  end if;
  begin
    perform public.admin_review_manual_payment(payment,true,null);
  exception when raise_exception then
    if sqlerrm='Khusus admin' then blocked := true; else raise; end if;
  end;
  if not blocked then raise exception 'Non-admin dapat menyetujui'; end if;
  perform set_config('request.jwt.claim.sub', admin_user::text, true);
  approved := public.admin_review_manual_payment(payment,true,null);
  if not approved or not exists (select 1 from public.stores where id=s and premium_until>now() and plan='premium') then
    raise exception 'Aktivasi premium gagal';
  end if;
  if public.admin_review_manual_payment(payment,true,null) then raise exception 'Pembayaran diproses dua kali'; end if;
end $$;
rollback;
