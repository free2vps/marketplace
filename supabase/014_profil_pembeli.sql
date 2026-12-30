-- HANYA setelah diuji pada database terisolasi dan rencana backup disetujui.
-- Satu profil/alamat utama per pengguna. Belum terhubung ke pesanan.
begin;
create table public.buyer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 100),
  phone text not null default '' check (char_length(phone) <= 30),
  address_line text not null default '' check (char_length(address_line) <= 200),
  village text not null default '' check (char_length(village) <= 100),
  district text not null default '' check (char_length(district) <= 100),
  city text not null default '' check (char_length(city) <= 100),
  province text not null default '' check (char_length(province) <= 100),
  postal_code text not null default '' check (postal_code = '' or postal_code ~ '^[0-9]{5}$')
);
alter table public.buyer_profiles enable row level security;
revoke all on public.buyer_profiles from public, anon, authenticated;
grant select, insert on public.buyer_profiles to authenticated;
-- PostgREST upsert mengikutsertakan user_id dalam UPDATE; RLS tetap melarang perubahan pemilik.
grant update (user_id, full_name, phone, address_line, village, district, city, province, postal_code) on public.buyer_profiles to authenticated;
create policy "Pembeli melihat profil sendiri" on public.buyer_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy "Pembeli membuat profil sendiri" on public.buyer_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Pembeli mengubah profil sendiri" on public.buyer_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
commit;
