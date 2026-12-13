-- Khusus database berisi fixture seed_dummy (jangan dijalankan pada produksi nyata).
-- Semua perubahan dibatalkan. Jalankan sebagai pemilik database di SQL Editor.
begin;
set local role anon;
do $$ begin
  if (select count(*) from public.products where locked) <> 0 then
    raise exception 'Produk terkunci terlihat oleh anonim';
  end if;
  if has_column_privilege('anon','public.stores','owner_id','select')
     or has_column_privilege('anon','public.stores','xendit_account_id','select')
     or has_table_privilege('anon','public.orders','select') then
    raise exception 'Hak akses anonim berlebihan';
  end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub', (select owner_id::text from public.stores where slug='butik-tenun-samawa'), true);
set local role authenticated;
do $$ declare changed int; own_store uuid; other_store uuid; begin
  select id into own_store from public.stores where slug='butik-tenun-samawa';
  select id into other_store from public.stores where slug='dapur-ayam-taliwang-bu-ratna';
  if own_store is null or other_store is null then raise exception 'Fixture tidak ditemukan'; end if;
  update public.products set name=name where store_id=other_store;
  get diagnostics changed = row_count;
  if changed <> 0 then raise exception 'Pemilik dapat mengubah produk toko lain'; end if;
  update public.products set name=name where store_id=own_store;
  get diagnostics changed = row_count;
  if changed = 0 then raise exception 'Pemilik tidak dapat mengubah produk sendiri'; end if;
end $$;
rollback;
