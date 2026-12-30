-- Khusus database terisolasi dengan migrasi 014 dan dua akun dummy di auth.users.
-- Tidak untuk produksi; seluruh perubahan dibatalkan. Jalankan sebagai pemilik database.
begin;
create temporary table buyer_test_ids (n integer primary key, id uuid not null);
insert into buyer_test_ids
select row_number() over (order by id)::integer, id from auth.users order by id limit 2;
do $$ begin
  if (select count(*) from buyer_test_ids) <> 2 then raise exception 'Diperlukan dua akun dummy'; end if;
  if has_table_privilege('anon', 'public.buyer_profiles', 'select') then raise exception 'Anonim memiliki akses tabel'; end if;
end $$;
-- Data ini hanya sementara dan rollback, jangan gunakan akun nyata.
insert into public.buyer_profiles(user_id, full_name, address_line)
select id, 'Uji ' || n, 'Alamat dummy ' || n from buyer_test_ids
on conflict (user_id) do update set full_name=excluded.full_name, address_line=excluded.address_line;
grant select on buyer_test_ids to authenticated;
select set_config('request.jwt.claim.sub', (select id::text from buyer_test_ids where n = 1), true);
set local role authenticated;
do $$ declare affected integer; begin
  if (select count(*) from public.buyer_profiles where user_id in (select id from buyer_test_ids)) <> 1 then raise exception 'Profil toko lain terlihat'; end if;
  update public.buyer_profiles set full_name='Tidak boleh' where user_id=(select id from buyer_test_ids where n=2);
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'Profil pengguna lain dapat diubah'; end if;
  insert into public.buyer_profiles(user_id, full_name) values ((select id from buyer_test_ids where n=1), 'Nama baru')
  on conflict (user_id) do update set user_id=excluded.user_id, full_name=excluded.full_name;
  if not exists (select 1 from public.buyer_profiles where user_id=(select id from buyer_test_ids where n=1) and full_name='Nama baru') then raise exception 'Upsert profil sendiri gagal'; end if;
  begin
    update public.buyer_profiles set user_id=(select id from buyer_test_ids where n=2) where user_id=(select id from buyer_test_ids where n=1);
    raise exception 'Perubahan pemilik tidak ditolak';
  exception when insufficient_privilege then null; end;
end $$;
rollback;
