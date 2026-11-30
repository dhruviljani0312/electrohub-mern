import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, ShieldCheck, Truck, Headphones,
  Sparkles, Cpu, Cable, BatteryCharging, Watch, Monitor, Volume2, Star, RefreshCw
} from 'lucide-react';
import api, { errorMessage } from '../api';
import ProductCard from '../components/ProductCard';
import HeroProductImage from '../components/HeroProductImage';
import Reveal from '../components/Reveal';
import { ProductCardSkeleton } from '../components/ui/Skeleton';

const categories = [
  { name: 'Audio', desc: 'ANC headphones & acoustic speakers', icon: Volume2 },
  { name: 'Chargers', desc: 'GaN II ultra-fast USB-C PD adapters', icon: BatteryCharging },
  { name: 'Computer', desc: 'Mechanical keyboards, mice & risers', icon: Monitor },
  { name: 'Power', desc: 'Flight-safe high-density power banks', icon: Cpu },
  { name: 'Cables', desc: '100W braided cables & 7-in-1 hubs', icon: Cable },
  { name: 'Wearables', desc: 'Quick-release bands & watch gear', icon: Watch }
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewsError, setReviewsError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [activeTab, setActiveTab] = useState('featured');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    api.get('/products')
      .then((r) => {
        if (active) setProducts(r.data);
      })
      .catch((err) => {
        if (active) setLoadError(errorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    let active = true;
    api.get('/products/reviews/featured')
      .then((response) => {
        if (active) setReviews(response.data);
      })
      .catch((err) => {
        if (active) setReviewsError(errorMessage(err));
      });
    return () => {
      active = false;
    };
  }, []);

  const showcased = useMemo(() => {
    if (activeTab === 'top-rated') {
      return products
        .filter((product) => product.reviewCount > 0)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 4);
    }
    if (activeTab === 'new') {
      return products.filter((p) => p.badge === 'New').slice(0, 4);
    }
    if (activeTab === 'deals') {
      return products.filter((p) => p.originalPrice > p.price).slice(0, 4);
    }
    return products.filter((p) => p.featured).slice(0, 4);
  }, [products, activeTab]);

  const offerPercent = useMemo(() => products.reduce((largest, product) => {
    if (!['Chargers', 'Computer'].includes(product.category) || product.originalPrice <= product.price) return largest;
    return Math.max(largest, Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100));
  }, 0), [products]);

  return (
    <main id="main-content">
      {/* Hero */}
      <section className="hero-bg overflow-hidden border-b border-white/10">
        <div className="container-shell grid items-center gap-10 py-14 lg:min-h-[600px] lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div className="relative z-10">
            <Reveal>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
                <Sparkles size={13} /> Precision Hardware Storefront
              </span>
            </Reveal>

            <Reveal delay={0.06}>
              <h1
                className="mt-6 font-display font-bold tracking-tight text-white"
                style={{ fontSize: 'clamp(2.3rem, 4.6vw, 4.25rem)', lineHeight: 1.04 }}
              >
                The right gear for <span className="text-blue-300">better setups.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Thoughtful tech essentials for the commute, the desk, and everywhere in between. Find your next everyday favorite.
              </p>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/products"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-blue-300 px-6 py-3 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-white"
                >
                  Shop all gear <ArrowUpRight size={17} />
                </Link>
                <a
                  href="#showcase"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Meet the lineup
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.24}>
              <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-slate-300 sm:max-w-lg">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-400">Catalog</dt>
                  <dd className="tabular-nums mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                    {loading ? '...' : loadError ? 'Unavailable' : `${products.length}+ Gear`}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-400">Payment</dt>
                  <dd className="mt-1 font-display text-lg font-bold text-white sm:text-xl">Cash on delivery</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-400">Account</dt>
                  <dd className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">Order tracking</dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <Reveal delay={0.14} className="relative">
            <HeroProductImage />
          </Reveal>
        </div>
      </section>

      {/* Categories */}
      <section className="container-shell py-16 lg:py-20">
        <Reveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="section-title">Find your next essential</h2>
            </div>
            <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
              Shop everything <ArrowRight size={15} />
            </Link>
          </div>
        </Reveal>

        <div className="grid gap-x-10 sm:grid-cols-2">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                  key={cat.name}
                  to={`/products?category=${encodeURIComponent(cat.name)}`}
                  className="group flex min-h-[92px] items-center justify-between gap-4 border-b border-hairline py-5 transition-colors hover:border-brand"
                >
                  <div className="flex items-center gap-3.5">
                    <Icon size={19} strokeWidth={1.7} className="shrink-0 text-brand" aria-hidden="true" />
                    <div>
                      <h3 className="font-display text-base font-semibold text-ink">{cat.name}</h3>
                      <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{cat.desc}</p>
                    </div>
                  </div>
                  <ArrowUpRight size={17} className="shrink-0 text-[var(--text-muted)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" />
                </Link>
            );
          })}
        </div>
      </section>

      {/* Showcase Tabs */}
      <section id="showcase" className="border-y border-hairline bg-subtle/50 py-16 lg:py-20">
        <div className="container-shell">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="section-title">Good gear, ready for every day</h2>
            </div>

            <div role="group" aria-label="Filter product collection" className="flex flex-wrap gap-2">
              {[
                ['featured', 'Featured'],
                ['top-rated', 'Top Rated'],
                ['new', 'New Arrivals'],
                ['deals', 'Special Offers']
              ].map(([id, label]) => (
                <button
                  key={id}
                  aria-pressed={activeTab === id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`min-h-[44px] rounded-lg px-4 py-2 text-xs font-semibold transition ${
                    activeTab === id
                      ? 'bg-brand text-[var(--brand-on-primary)] shadow-xs'
                      : 'border border-hairline bg-surface text-[var(--text-secondary)] hover:text-ink'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : loadError ? (
            <div role="alert" className="surface-card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-lg font-semibold text-ink">We couldn’t load the lineup</h3>
                <p className="mt-1 max-w-xl text-sm text-[var(--text-secondary)]">{loadError}</p>
              </div>
              <button type="button" onClick={() => setReloadKey((key) => key + 1)} className="btn-secondary shrink-0">
                <RefreshCw size={15} /> Try again
              </button>
            </div>
          ) : showcased.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {showcased.map((p, i) => (
                <ProductCard key={p._id} product={p} index={i} />
              ))}
            </div>
          ) : (
            <div className="border-y border-hairline py-12">
              <h3 className="font-display text-xl font-semibold text-ink">A fresh shelf is on its way</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                {products.length ? 'There are no items in this collection just yet. Browse the full catalog to see what’s available.' : 'The catalog is empty right now. Please check back soon.'}
              </p>
            </div>
          )}

          <div className="mt-10 text-center">
            <Link to="/products" className="btn-secondary">
              Browse all gear ({products.length}) <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Promo & Value Props */}
      <section className="container-shell py-16 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <Reveal className="hero-bg flex min-h-[300px] flex-col justify-between rounded-2xl p-8 text-white sm:p-10">
            <div>
              <span className="inline-block rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-300">
                Workstation Upgrade Offer
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold sm:text-3xl">
                {offerPercent > 0
                  ? `Save up to ${offerPercent}% on selected chargers & computer gear.`
                  : 'Explore chargers and computer gear for your setup.'}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
                Browse current prices and availability, then choose a delivery option at checkout.
              </p>
            </div>
            <div className="mt-7">
              <Link
                to="/products?category=Chargers"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-300 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-white"
              >
                Shop GaN Chargers <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>

          <div className="divide-y divide-hairline border-y border-hairline">
            {[
              [Truck, 'Express & Free Standard Delivery', 'Free standard shipping on every order, or upgrade to Express Priority at checkout.'],
              [ShieldCheck, 'Stock checked at checkout', 'Product availability is checked again when an order is placed.'],
              [Headphones, 'Order status in your account', 'Review the recorded status and updates for orders placed through your account.']
            ].map(([Icon, title, desc], i) => (
              <Reveal key={title} delay={i * 0.05}>
                <div className="flex items-start gap-4 py-5">
                  <Icon size={19} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
                  <div className="max-w-sm">
                    <h3 className="font-display text-sm font-bold text-ink">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {(reviews.length > 0 || reviewsError) && (
        <section className="container-shell pb-8">
          <Reveal>
            <h2 className="section-title">Reviews from shoppers</h2>
          </Reveal>
          {reviewsError ? (
            <p role="alert" className="mt-5 rounded-xl border border-hairline p-4 text-sm text-[var(--text-secondary)]">
              Customer reviews could not be loaded: {reviewsError}
            </p>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {reviews.map((review, index) => (
                <Reveal key={review._id} delay={index * 0.05}>
                  <article className="surface-card h-full p-5">
                    <div className="flex items-center gap-1 text-amber-500" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: review.rating }, (_, star) => (
                        <Star key={star} size={13} className="fill-current" />
                      ))}
                    </div>
                    <blockquote className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                      “{review.comment}”
                    </blockquote>
                    <div className="mt-5 border-t border-hairline pt-3">
                      <p className="text-sm font-semibold text-ink">{review.name}</p>
                      <Link
                        to={`/products/${review.productId}`}
                        className="mt-1 block truncate text-xs text-brand hover:underline"
                      >
                        {review.productName}
                      </Link>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
