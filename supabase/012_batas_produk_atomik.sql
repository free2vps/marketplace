-- Serialisasi penambahan produk per toko agar dua permintaan bersamaan tidak
-- sama-sama lolos pemeriksaan batas paket. Transaksi memegang lock sampai selesai.
begin;
create or replace function public.products_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform 1 from public.stores where id = new.store_id for update;
  if not found then
    raise exception 'Toko tidak ditemukan';
  end if;
  if (select count(*) from public.products where store_id = new.store_id) >= public.product_limit(new.store_id) then
    raise exception 'Paket Gratis dibatasi % produk. Tingkatkan ke Premium untuk produk tanpa batas',
      public.setting_num('plan.free_product_limit', 10)::int;
  end if;
  new.priority := case when exists (select 1 from public.stores where id = new.store_id and premium_until > now()) then 1 else 0 end;
  return new;
end;
$$;
commit;
