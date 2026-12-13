-- Hanya untuk database dummy, setelah migrasi 013; semua metadata objek dibatalkan.
-- Tidak mengunggah file melalui Storage API dan tidak menguji browser.
-- Tidak menguji DELETE: Supabase melarang penghapusan objek langsung melalui SQL.
begin;
select set_config('test.owner', (select owner_id::text from public.stores where slug = 'butik-tenun-samawa'), true);
select set_config('test.own', (select id::text from public.stores where slug = 'butik-tenun-samawa'), true);
select set_config('test.other', (select id::text from public.stores where slug = 'toko-uji-libertyis-ketan-hijau-34d98e'), true);
do $$ begin
  if current_setting('test.owner') = '' or current_setting('test.own') = '' or current_setting('test.other') = '' then
    raise exception 'Fixture toko tidak ditemukan';
  end if;
end $$;
select set_config('request.jwt.claim.sub', current_setting('test.owner'), true);
set local role authenticated;
do $$ declare bucket text; begin
  foreach bucket in array array['produk', 'banner'] loop
    insert into storage.objects (bucket_id, name) values (bucket, current_setting('test.own') || '/rls-test-own.webp');
    begin
      insert into storage.objects (bucket_id, name) values (bucket, current_setting('test.other') || '/rls-test-forbidden.webp');
      raise exception 'Unggah ke toko lain diizinkan: %', bucket;
    exception when insufficient_privilege then null;
    end;
  end loop;
end $$;
rollback;
