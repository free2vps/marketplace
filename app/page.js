import Link from 'next/link';
import { supabase } from '../lib/supabase';
import SearchHeader from './components/SearchHeader';
import ProductCard from './components/ProductCard';
import StoreCard from './components/StoreCard';
import BannerCarousel from './components/BannerCarousel';
import { CATALOG_PAGE_SIZE, CATALOG_MAX_PAGE, catalogPage, catalogHref as buildHref } from '../lib/catalog';

export const revalidate = 0; // selalu ambil data terbaru

const TABS = [
  { key: 'terlaris', label: 'Terlaris' },
  { key: 'rating', label: 'Rating terbaik' },
  { key: 'dicari', label: 'Paling dicari' },
  { key: 'diskon', label: 'Diskon' },
];
export default async function HomePage({ searchParams }) {
  searchParams = await searchParams;
  const q = String(searchParams?.q || '').trim().slice(0, 60);
  const kategori = String(searchParams?.kategori || '');
  const tab = TABS.some((t) => t.key === searchParams?.tab) ? searchParams.tab : 'terlaris';
  const page = catalogPage(searchParams?.page);
  const offset = (page - 1) * CATALOG_PAGE_SIZE;

  const [{ data: categories }, { data: popular }, { data: bannerRows }, { data: slotRows }, { data: topStores }] = await Promise.all([
    supabase.from('categories').select('id, name, slug').order('name'),
    supabase
      .from('search_terms')
      .select('term')
      .order('hits', { ascending: false })
      .order('last_at', { ascending: false })
      .limit(6),
    supabase.from('banners').select('id, slot, title, image_path, link_type, link_value'),
    supabase.from('banner_slots').select('key, width, height').eq('is_active', true),
    supabase.from('stores')
      .select('id, name, slug, logo_url, address, is_boosted, verified_at, rating_avg, rating_count')
      .eq('subscription_status', 'active')
      .order('is_boosted', { ascending: false })
      .order('rating_avg', { ascending: false })
      .order('visit_count', { ascending: false })
      .limit(4),
    ...(q ? [supabase.rpc('log_search', { p_term: q })] : []),
  ]);

  let query = supabase
    .from('products')
    .select(
      'id, name, price, promo_price, promo_ends_at, image_path, sold_count, rating_avg, rating_count, stores(name, slug, logo_url, verified_at)'
    )
    .eq('is_available', true);

  if (q) query = query.ilike('name', `%${q.replace(/[%_,]/g, ' ')}%`);

  const activeCategory = categories?.find((c) => c.slug === kategori);
  if (activeCategory) query = query.eq('category_id', activeCategory.id);

  // Toko Premium mendapat prioritas hanya pada pencarian dan penelusuran kategori
  if (q || activeCategory) query = query.order('priority', { ascending: false });

  if (tab === 'diskon') {
    query = query
      .not('promo_price', 'is', null)
      .or(`promo_ends_at.is.null,promo_ends_at.gt.${new Date().toISOString()}`)
      .order('created_at', { ascending: false });
  } else if (tab === 'rating') {
    query = query
      .order('rating_avg', { ascending: false })
      .order('rating_count', { ascending: false })
      .order('created_at', { ascending: false });
  } else if (tab === 'dicari') {
    query = query
      .order('view_count', { ascending: false })
      .order('created_at', { ascending: false });
  } else {
    query = query
      .order('sold_count', { ascending: false })
      .order('created_at', { ascending: false });
  }

  // id membuat urutan deterministik ketika nilai pengurutan lain sama.
  const { data: rows, error } = await query.order('id', { ascending: true }).range(offset, offset + CATALOG_PAGE_SIZE);
  const hasMore = (rows?.length || 0) > CATALOG_PAGE_SIZE;
  const products = (rows || []).slice(0, CATALOG_PAGE_SIZE);

  // Banner sewa yang sedang tayang (tabel hanya memberi banner yang disetujui dan dalam tanggalnya)
  const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
  const bannersOf = (slot) => shuffle((bannerRows || []).filter((b) => b.slot === slot));
  const ratioOf = (slot) => {
    const sl = (slotRows || []).find((x) => x.key === slot);
    return sl ? `${sl.width} / ${sl.height}` : '3 / 1';
  };
  const topBanners = bannersOf('home_top');
  const middleBanners = bannersOf('home_middle');

  return (
    <>
      <SearchHeader q={q} />

      {popular?.length > 0 && (
        <div className="pop-strip">
          <div className="pop-inner">
            <span>Populer:</span>
            {popular.map((s) => (
              <Link key={s.term} className="chip chip-ghost" href={buildHref({ q: s.term })}>
                {s.term}
              </Link>
            ))}
          </div>
        </div>
      )}

      {topBanners.length > 0 && (
        <div className="banner-section">
          <BannerCarousel banners={topBanners} ratio={ratioOf('home_top')} />
        </div>
      )}

      <nav className="cat-strip" aria-label="Kategori produk">
        <div className="chip-row">
          <Link className={`chip${!activeCategory ? ' is-active' : ''}`} href={buildHref({ q, tab })} aria-current={!activeCategory ? 'page' : undefined}>
            Semua
          </Link>
          {categories?.map((c) => (
            <Link
              key={c.id}
              className={`chip${activeCategory?.id === c.id ? ' is-active' : ''}`}
              aria-current={activeCategory?.id === c.id ? 'page' : undefined}
              href={buildHref({ q, kategori: c.slug, tab })}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </nav>

      <main className="container catalog">
        <div className="catalog-heading">
          <div>
            <p className="catalog-eyebrow">TEMUKAN PRODUK LOKAL</p>
            <h1>{q ? `Hasil untuk "${q}"` : 'Produk untukmu'}</h1>
            <p className="catalog-intro">Jelajahi pilihan dari toko dan usaha lokal Taliwang.</p>
          </div>
          <Link href="/toko" className="catalog-stores-link">Jelajahi toko <span aria-hidden="true">→</span></Link>
        </div>

        <nav className="tabs" aria-label="Urutan produk">
          {TABS.map((t) => (
            <Link
              key={t.key}
              className={`tab${tab === t.key ? ' is-active' : ''}`}
              aria-current={tab === t.key ? 'page' : undefined}
              href={buildHref({ q, kategori, tab: t.key })}
            >
              {t.label}
            </Link>
          ))}
        </nav>

        {error && (
          <div className="alert alert-error" role="alert">Produk belum bisa dimuat. Periksa koneksi dan coba muat ulang halaman.</div>
        )}

        {!error && products.length === 0 && (
          <div className="empty">
            {page > 1
              ? 'Tidak ada produk di halaman ini. Kembali ke halaman sebelumnya atau ubah filter.'
              : q || activeCategory || tab === 'diskon'
              ? 'Belum ada produk yang cocok. Coba kata kunci, kategori, atau tab lain.'
              : 'Belum ada produk. Toko yang sudah aktif bisa menambahkan produk dari dashboard.'}
          </div>
        )}

        {!error && (
          <div className="catalog-results">
            <p>{products.length > 0 ? `Menampilkan ${offset + 1}–${offset + products.length} produk` : 'Tidak ada produk di halaman ini'}</p>
            {(q || activeCategory || tab !== 'terlaris') && <Link href="/">Hapus filter</Link>}
          </div>
        )}

        {products.length > 0 && (
          <div className="product-grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} href={`/produk/${p.id}`} />
            ))}
          </div>
        )}

        {!error && (page > 1 || hasMore) && (
          <nav className="catalog-pagination" aria-label="Halaman produk">
            {page > 1 && <Link className="btn btn-outline" href={buildHref({ q, kategori, tab, page: page - 1 })}>← Sebelumnya</Link>}
            <span>Halaman {page}</span>
            {hasMore && page < CATALOG_MAX_PAGE && <Link className="btn btn-outline" href={buildHref({ q, kategori, tab, page: page + 1 })}>Berikutnya →</Link>}
            {hasMore && page === CATALOG_MAX_PAGE && <span>Persempit pencarian untuk melihat produk lainnya.</span>}
          </nav>
        )}

        {middleBanners.length > 0 && (
          <div style={{ marginTop: 40 }}>
            <BannerCarousel banners={middleBanners} ratio={ratioOf('home_middle')} />
          </div>
        )}

        <div className="section-row">
          <h2>Toko terbaik di Taliwang</h2>
          <Link className="btn btn-navy btn-sm" href="/toko">
            Lihat semua toko
          </Link>
        </div>

        {topStores?.length > 0 ? (
          <div className="store-grid store-grid-4">
            {topStores.map((s) => (
              <StoreCard key={s.id} store={s} />
            ))}
          </div>
        ) : (
          <div className="empty">Belum ada toko yang aktif.</div>
        )}
      </main>
    </>
  );
}
