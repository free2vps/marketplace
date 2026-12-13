-- Nama folder harus berasal dari objek storage, bukan kolom name pada stores.
-- RLS tetap membatasi unggah/hapus ke pemilik toko; unggah produk hanya untuk toko aktif.
drop policy if exists "produk_owner_insert" on storage.objects;
create policy "produk_owner_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'produk' and exists (
    select 1 from public.stores s
    where s.id::text = (storage.foldername(objects.name))[1]
      and s.owner_id = auth.uid() and s.subscription_status = 'active'
  ));

drop policy if exists "produk_owner_delete" on storage.objects;
create policy "produk_owner_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'produk' and exists (
    select 1 from public.stores s
    where s.id::text = (storage.foldername(objects.name))[1]
      and s.owner_id = auth.uid()
  ));

drop policy if exists "banner_insert" on storage.objects;
create policy "banner_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'banner' and exists (
    select 1 from public.stores s
    where s.id::text = (storage.foldername(objects.name))[1]
      and s.owner_id = auth.uid()
  ));

drop policy if exists "banner_delete" on storage.objects;
create policy "banner_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'banner' and exists (
    select 1 from public.stores s
    where s.id::text = (storage.foldername(objects.name))[1]
      and s.owner_id = auth.uid()
  ));
