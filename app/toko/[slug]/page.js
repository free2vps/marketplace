import { notFound } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';
import SearchHeader from '../../components/SearchHeader';
import PageNav from '../../components/PageNav';
import StoreAvatar from '../../components/StoreAvatar';
import VerifiedBadge from '../../components/VerifiedBadge';
import WhatsAppButton from '../../components/WhatsAppButton';
import ProductCard from '../../components/ProductCard';
import TrackVisit from '../../components/TrackVisit';

export const revalidate = 0;

export default async function TokoPage({ params, searchParams }) {
  params = await params;
  searchParams = await searchParams;
  const { data: store } = await supabase
    .from('stores')
    .select(
      'id, name, slug, logo_url, description, address, phone, is_boosted, is_open, verified_at, rating_avg, rating_count'
    )
    .eq('slug', params.slug)
    .maybeSingle();

  if (!store) notFound();

  const [{ data: products, error }, { data: reviews }] = await Promise.all([
    supabase
      .from('products')
      .select(
        'id, name, price, promo_price, promo_ends_at, image_path, sold_count, rating_avg, rating_count, categories(name, slug)'
      )
      .eq('store_id', store.id)
      .eq('is_available', true)
      .order('created_at', { ascending: false }),
    supabase
      .from('reviews')
      .select('id, rating, comment, reviewer_name, created_at')
      .eq('store_id', store.id)
      .order('created_at', { ascending: false })
      .limit(6),
  ]);

  const categories = [];
  const seen = new Set();
  for (const p of products || []) {
    if (p.categories && !seen.has(p.categories.slug)) {
      seen.add(p.categories.slug);
      categories.push(p.categories);
    }
  }

  const kategori = String(searchParams?.kategori || '');
  const shown = kategori
    ? (products || []).filter((p) => p.categories?.slug === kategori)
    : products || [];

  return (
    <>
      <SearchHeader />
      <PageNav crumbs={[{ label: 'Semua toko', href: '/toko' }, { label: store.name }]} />
      <TrackVisit slug={store.slug} />

      <section className="store-banner">
        <div className="store-banner-inner">
          <div className="grow">
            <div className="store-title">
              <StoreAvatar store={store} size="lg" />
              <h1>
                {store.name} <VerifiedBadge store={store} size={22} />
              </h1>
            </div>
            <p>
              {store.rating_count > 0 ? (
                <>
                  <span className="star">★</span> <strong>{Number(store.rating_avg).toFixed(1)}</strong>{' '}
                  ({store.rating_count} ulasan)
                </>
              ) : (
                'Belum ada ulasan'
              )}
              {store.address ? ` · ${store.address}` : ''}
            </p>
            {store.description && <p>{store.description}</p>}
            <p>
              {store.is_boosted && <span className="badge badge-gold">Pilihan</span>}{' '}
              <span className={`badge ${store.is_open ? 'badge-ok' : 'badge-warn'}`}>
                {store.is_open ? 'Buka' : 'Tutup'}
              </span>
            </p>
          </div>
          <WhatsAppButton
            phone={store.phone}
            slug={store.slug}
            label="Chat WhatsApp"
            message={`Halo ${store.name}, saya melihat tokomu di UMKM Taliwang dan ingin bertanya.`}
          />
        </div>
      </section>

      <main className="container">
        {categories.length > 0 && (
          <div className="chip-row">
            <Link className={`chip${!kategori ? ' is-active' : ''}`} href={`/toko/${store.slug}`}>
              Semua
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                className={`chip${kategori === c.slug ? ' is-active' : ''}`}
                href={`/toko/${store.slug}?kategori=${c.slug}`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        )}

        {error && <div className="alert alert-error">Produk belum bisa dimuat: {error.message}</div>}

        {!error && shown.length === 0 && (
          <div className="empty">Toko ini belum punya produk yang ditampilkan.</div>
        )}

        {shown.length > 0 && (
          <div className="product-grid">
            {shown.map((p) => (
              <ProductCard key={p.id} product={p} href={`/produk/${p.id}`} showStore={false} />
            ))}
          </div>
        )}

        {reviews?.length > 0 && (
          <section className="review-section">
            <h2>Ulasan pembeli</h2>
            <ul className="review-list">
              {reviews.map((r) => (
                <li key={r.id} className="review">
                  <div className="review-head">
                    <span className="review-name">{r.reviewer_name || 'Pembeli'}</span>
                    <span className="verified">Pembeli terverifikasi</span>
                  </div>
                  <div className="review-stars" aria-label={`${r.rating} dari 5 bintang`}>
                    {'★'.repeat(r.rating)}
                    {'☆'.repeat(5 - r.rating)}
                  </div>
                  {r.comment && <p>{r.comment}</p>}
                  <span className="muted small">
                    {new Date(r.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}
