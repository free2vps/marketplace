-- Hanya untuk lingkungan uji dengan feature.web_orders = false.
-- Memastikan pemanggilan langsung RPC anonim tidak melewati saklar server.
begin;
set local role anon;
do $$
declare pesan text;
begin
  begin
    perform public.create_guest_order(null, null, null, null, null, null, null, null);
    raise exception 'RPC membuat pesanan meski fitur dinonaktifkan';
  exception when others then
    get stacked diagnostics pesan = message_text;
    if pesan not like 'Pemesanan lewat aplikasi belum dibuka%' then
      raise exception 'Penolakan tidak sesuai: %', pesan;
    end if;
  end;
end $$;
rollback;
