import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X, RotateCcw, RefreshCw, Sparkles } from 'lucide-react';
import api, { errorMessage } from '../api';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import Breadcrumb from '../components/ui/Breadcrumb';
import { ProductCardSkeleton } from '../components/ui/Skeleton';

const CATEGORIES = ['All', 'Audio', 'Chargers', 'Cables', 'Computer', 'Power', 'Wearables'];
const BRANDS = ['All', 'Sony', 'Anker', 'Belkin', 'Nothing', 'Logitech', 'Keychron', 'Spigen', 'ElectroHub'];
const PAGE_SIZE = 8;

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [search, setSearch] = useState(params.get('search') || '');
  const [category, setCategory] = useState(params.get('category') || 'All');
  const [brand, setBrand] = useState(params.get('brand') || 'All');
  const [sort, setSort] = useState(params.get('sort') || 'newest');
  const [minPrice, setMinPrice] = useState(params.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') || '');
  const [minRating, setMinRating] = useState(params.get('minRating') || '');
  const [inStockOnly, setInStockOnly] = useState(params.get('inStock') === 'true');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Sync URL query params if user clicked a category link in Navbar
  useEffect(() => {
    const urlCat = params.get('category') || 'All';
    const urlSearch = params.get('search') || '';
    setCategory(urlCat);
    setSearch(urlSearch);
  }, [params]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    const query = {};
    if (search.trim()) query.search = search.trim();
    if (category && category !== 'All') query.category = category;
    if (brand && brand !== 'All') query.brand = brand;
    if (sort) query.sort = sort;
    if (minPrice) query.minPrice = minPrice;
    if (maxPrice) query.maxPrice = maxPrice;
    if (minRating) query.minRating = minRating;
    if (inStockOnly) query.inStock = 'true';

    const timer = setTimeout(() => {
      api.get('/products', { params: query })
        .then((r) => {
          if (active) {
            setProducts(r.data);
            setVisibleCount(PAGE_SIZE);
          }
        })
        .catch((err) => {
          if (active) setLoadError(errorMessage(err));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, category, brand, sort, minPrice, maxPrice, minRating, inStockOnly, reloadKey]);

  const updateCategory = (nextCat) => {
    setCategory(nextCat);
    const next = new URLSearchParams(params);
    if (nextCat === 'All') next.delete('category');
    else next.set('category', nextCat);
    setParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setBrand('All');
    setSort('newest');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setInStockOnly(false);
    setParams({}, { replace: true });
  };

  const visibleProducts = useMemo(() => products.slice(0, visibleCount), [products, visibleCount]);
  const hasMore = visibleCount < products.length;

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-ink">Category</h3>
        <div className="mt-3 flex flex-wrap gap-1.5 lg:flex-col">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => updateCategory(c)}
              className={`min-h-[40px] rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                category === c
                  ? 'bg-brand text-[var(--brand-on-primary)]'
                  : 'bg-subtle/70 text-[var(--text-secondary)] hover:bg-subtle hover:text-ink'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="filter-brand" className="text-xs font-bold uppercase tracking-wider text-ink">
          Brand
        </label>
        <select
          id="filter-brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="form-control mt-2"
        >
          {BRANDS.map((b) => (
            <option key={b} value={b}>
              {b === 'All' ? 'All brands' : b}
            </option>
          ))}
        </select>
      </div>

      <label htmlFor="filter-min-price" className="block text-xs font-bold uppercase tracking-wider text-ink">
        Minimum Price
        <input
          id="filter-min-price"
          type="number"
          min="0"
          max="4000"
          step="250"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          placeholder="₹0"
          className="form-control mt-2"
        />
      </label>

      <div>
        <label htmlFor="filter-price" className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink">
          <span>Maximum Price</span>
          <span className="tabular-nums text-brand">
            {maxPrice ? `₹${Number(maxPrice).toLocaleString('en-IN')}` : 'Any'}
          </span>
        </label>
        <input
          id="filter-price"
          type="range"
          min="500"
          max="4000"
          step="250"
          value={maxPrice || 4000}
          onChange={(e) => setMaxPrice(e.target.value === '4000' ? '' : e.target.value)}
          className="mt-3 w-full accent-[var(--brand-primary)]"
        />
        <div className="mt-1 flex justify-between text-[11px] text-[var(--text-muted)]">
          <span>₹500</span>
          <span>₹4,000+</span>
        </div>
      </div>

      <div>
        <label htmlFor="filter-rating" className="text-xs font-bold uppercase tracking-wider text-ink">
          Minimum Rating
        </label>
        <select
          id="filter-rating"
          value={minRating}
          onChange={(e) => setMinRating(e.target.value)}
          className="form-control mt-2"
        >
          <option value="">All ratings</option>
          <option value="4.5">4.5★ & up</option>
          <option value="4.7">4.7★ & up</option>
          <option value="4.8">4.8★ & up</option>
        </select>
      </div>

      <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="h-4 w-4 accent-[var(--brand-primary)]"
        />
        <span>In stock only</span>
      </label>

      <button type="button" onClick={resetFilters} className="btn-secondary w-full text-xs">
        <RotateCcw size={14} /> Reset all filters
      </button>
    </div>
  );

  return (
    <main id="main-content" className="container-shell min-h-[75vh] py-10">
      <Breadcrumb items={[{ label: 'Shop', to: '/products' }, ...(category !== 'All' ? [{ label: category }] : [])]} />

      <Reveal>
        <section className="relative isolate overflow-hidden rounded-3xl border border-hairline bg-gradient-to-br from-brand/10 via-surface to-emerald-500/10 px-5 py-7 shadow-soft sm:px-8 sm:py-9">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand/10 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand">
                <Sparkles size={13} aria-hidden="true" /> Curated tech essentials
              </span>
              <h1 className="section-title mt-4">
                Find your everyday <span className="text-brand">favorite.</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Thoughtful accessories for work, travel, and everything in between. Explore the lineup and find your next upgrade.
              </p>
            </div>
            <div className="rounded-2xl border border-hairline bg-surface/75 px-4 py-3 backdrop-blur-sm sm:min-w-[180px]">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">The collection</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">
                {loading ? 'Loading…' : loadError ? 'Unavailable' : `${products.length} products`}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">Across 6 gear categories</p>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal delay={0.06} className="mt-5">
        <section aria-label="Browse product categories" className="surface-card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-ink">Browse categories</h2>
            <span className="text-[11px] text-[var(--text-muted)]">Choose your next upgrade</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                onClick={() => updateCategory(c)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition duration-200 hover:-translate-y-0.5 ${
                  category === c
                    ? 'border-brand bg-brand text-[var(--brand-on-primary)] shadow-soft'
                    : 'border-hairline bg-surface text-[var(--text-secondary)] hover:border-brand/50 hover:text-brand'
                }`}
              >
                {c === 'All' ? 'All gear' : c}
              </button>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal delay={0.1} className="mt-5">
        <div className="surface-card flex flex-wrap items-center gap-2.5 p-3 sm:p-4">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products or brands…"
              aria-label="Search catalog"
              className="form-control pl-10 pr-8"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-ink"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <label htmlFor="sort-products" className="sr-only">Sort products</label>
          <select
            id="sort-products"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="form-control w-auto min-w-[165px]"
          >
            <option value="newest">Newest arrivals</option>
            <option value="rating">Highest rated</option>
            <option value="price-low">Price: Low to high</option>
            <option value="price-high">Price: High to low</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((o) => !o)}
            className="btn-secondary lg:hidden"
          >
            <SlidersHorizontal size={15} /> Filters
          </button>
        </div>
      </Reveal>

      {mobileFiltersOpen && (
        <Reveal className="mt-5 lg:hidden">
          <div className="surface-card p-5">{filterPanel}</div>
        </Reveal>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[248px_1fr]">
        <Reveal className="hidden h-fit lg:sticky lg:top-24 lg:block">
          <aside>
            <div className="surface-card p-5">{filterPanel}</div>
          </aside>
        </Reveal>

        <section aria-live="polite">
          <Reveal className="mb-5">
            <div className="flex items-center justify-between rounded-xl border border-hairline bg-subtle/50 px-4 py-3 text-xs font-medium text-[var(--text-muted)]">
              <span>
                {loading
                  ? 'Loading catalog…'
                  : loadError
                    ? 'Catalog unavailable'
                    : `Showing ${visibleProducts.length} of ${products.length} product${products.length === 1 ? '' : 's'}`}
              </span>
            </div>
          </Reveal>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : loadError ? (
            <div role="alert" className="surface-card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">We couldn’t load the catalog</h2>
                <p className="mt-1 max-w-xl text-sm text-[var(--text-secondary)]">{loadError}</p>
              </div>
              <button type="button" onClick={() => setReloadKey((key) => key + 1)} className="btn-secondary shrink-0">
                <RefreshCw size={15} /> Try again
              </button>
            </div>
          ) : products.length ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {visibleProducts.map((p, i) => (
                  <ProductCard key={p._id} product={p} index={i} />
                ))}
              </div>
              {hasMore && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="btn-secondary"
                  >
                    Load more products ({products.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="surface-card py-20 text-center">
              <p className="font-display text-xl font-bold text-ink">No matching accessories</p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Adjust your price range, category, or search term to explore available inventory.
              </p>
              <button type="button" onClick={resetFilters} className="btn-primary mt-6">
                Reset filters
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
