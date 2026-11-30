import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, ShieldCheck, Truck, Headphones,
  Sparkles, Cpu, Cable, BatteryCharging, Watch, Monitor, Volume2, Star
} from 'lucide-react';
import api from '../api';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import { ProductCardSkeleton } from '../components/ui/Skeleton';

const HeroHardware3D = lazy(() => import('../components/HeroHardware3D'));

const categories = [
  { name: 'Audio', desc: 'ANC headphones & acoustic speakers', icon: Volume2 },
  { name: 'Chargers', desc: 'GaN II ultra-fast USB-C PD adapters', icon: BatteryCharging },
  { name: 'Computer', desc: 'Mechanical keyboards, mice & risers', icon: Monitor },
  { name: 'Power', desc: 'Flight-safe high-density power banks', icon: Cpu },
  { name: 'Cables', desc: '100W braided cables & 7-in-1 hubs', icon: Cable },
  { name: 'Wearables', desc: 'Quick-release bands & watch gear', icon: Watch }
];

const testimonials = [
  {
    name: 'Aarav Patel',
    role: 'Product Designer',
    quote: 'The 65W GaN hub replaced three bulky laptop bricks in my backpack. Build quality feels truly flagship.',
    product: 'MagCharge 65W GaN Desktop Hub'
  },
  {
    name: 'Meera Krishnan',
    role: 'Software Engineer',
    quote: 'Order tracking was transparent from warehouse scan to doorstep, and the Keychron board arrived factory-sealed.',
    product: 'Tactile Mechanical RGB Keyboard'
  },
  {
    name: 'Siddharth Rao',
    role: 'Audio Producer',
    quote: 'Clean pricing, authentic brands, and zero clutter. ElectroHub is my default for workstation upgrades.',
    product: 'Sonic Pro Wireless Headphones'
  }
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('featured');

  useEffect(() => {
    setLoading(true);
    api.get('/products')
      .then((r) => setProducts(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const showcased = useMemo(() => {
    if (activeTab === 'trending') {
      return [...products].sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0)).slice(0, 4);
    }
    if (activeTab === 'new') {
      return products.filter((p) => p.badge === 'New' || p.badge === 'Trending').slice(0, 4);
    }
    if (activeTab === 'deals') {
      return products.filter((p) => p.originalPrice > p.price).slice(0, 4);
    }
    return products.filter((p) => p.featured).slice(0, 4);
  }, [products, activeTab]);

  return (
    <main id="main-content">
      {/* Hero */}
      <section className="hero-bg overflow-hidden border-b border-white/10">
        <div className="container-shell grid items-center gap-10 py-14 lg:min-h-[600px] lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div className="relative z-10">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-mint-bright">
                <Sparkles size={13} /> Precision Hardware Storefront
              </span>
            </Reveal>

            <Reveal delay={0.06}>
              <h1
                className="mt-6 font-display font-bold tracking-tight text-white"
                style={{ fontSize: 'clamp(2.3rem, 4.6vw, 4.25rem)', lineHeight: 1.04 }}
              >
                Engineered gear for <span className="text-mint-bright">everyday setups.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Curated GaN chargers, studio audio, mechanical peripherals, and high-speed connectivity built to outlast daily travel and desk workflows.
              </p>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/products"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-mint-bright px-6 py-3 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-white"
                >
                  Explore catalog <ArrowUpRight size={17} />
                </Link>
                <a
                  href="#showcase"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Browse highlights
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.24}>
              <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-slate-300 sm:max-w-lg">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-400">Catalog</dt>
                  <dd className="tabular-nums mt-1 font-display text-xl font-bold text-white sm:text-2xl">12+ Gear</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-400">Dispatch</dt>
                  <dd className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">24-Hr Ship</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-400">Warranty</dt>
                  <dd className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">2-Yr Care</dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <Reveal delay={0.14} className="relative">
            <Suspense
              fallback={
                <div className="skeleton-shimmer h-[340px] w-full rounded-3xl border border-white/10 sm:h-[420px]" />
              }
            >
              <HeroHardware3D />
            </Suspense>
          </Reveal>
        </div>
      </section>

      {/* Categories */}
      <section className="container-shell py-16 lg:py-20">
        <Reveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Hardware Categories</p>
              <h2 className="section-title">Shop by system layer</h2>
            </div>
            <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
              View all categories <ArrowRight size={15} />
            </Link>
          </div>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <Reveal key={cat.name} delay={idx * 0.04}>
                <Link
                  to={`/products?category=${encodeURIComponent(cat.name)}`}
                  className="surface-card group flex items-center justify-between gap-4 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-brand hover:shadow-soft"
                >
                  <div className="flex items-center gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                      <Icon size={22} />
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-ink">{cat.name}</h3>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{cat.desc}</p>
                    </div>
                  </div>
                  <ArrowUpRight size={17} className="shrink-0 text-[var(--text-muted)] transition group-hover:text-brand" />
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Showcase Tabs */}
      <section id="showcase" className="border-y border-hairline bg-subtle/50 py-16 lg:py-20">
        <div className="container-shell">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Curated Lineup</p>
              <h2 className="section-title">Hardware built for daily velocity</h2>
            </div>

            <div role="tablist" aria-label="Product showcase collections" className="flex flex-wrap gap-2">
              {[
                ['featured', 'Featured'],
                ['trending', 'Best Sellers'],
                ['new', 'New Arrivals'],
                ['deals', 'Special Offers']
              ].map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={activeTab === id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    activeTab === id
                      ? 'bg-brand text-white shadow-xs'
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
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {showcased.map((p, i) => (
                <ProductCard key={p._id} product={p} index={i} />
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link to="/products" className="btn-secondary">
              Browse full catalog ({products.length}) <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Promo & Value Props */}
      <section className="container-shell py-16 lg:py-20">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          <Reveal className="hero-bg flex flex-col justify-between rounded-3xl p-8 text-white sm:p-10">
            <div>
              <span className="inline-block rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-mint-bright">
                Workstation Upgrade Offer
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold sm:text-3xl">
                Save up to 31% on GaN chargers & mechanical input gear.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
                Every order includes verified inventory stock reservation, real-time shipment milestone tracking, and free standard delivery.
              </p>
            </div>
            <div className="mt-7">
              <Link
                to="/products?category=Chargers"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-mint-bright px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-white"
              >
                Shop GaN Chargers <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>

          <div className="grid gap-4">
            {[
              [Truck, 'Express & Free Standard Delivery', 'Free standard shipping on every order, or upgrade to Express Priority at checkout.'],
              [ShieldCheck, 'Protected Account & Stock', 'Atomic inventory checks prevent overselling and keep order records accurate.'],
              [Headphones, 'Dedicated Support Team', 'Need compatibility help? Reach our hardware specialists via the Support hub.']
            ].map(([Icon, title, desc], i) => (
              <Reveal key={title} delay={i * 0.05}>
                <div className="surface-card flex items-start gap-4 p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                    <Icon size={20} />
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-bold text-ink">{title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="container-shell pb-8">
        <Reveal>
          <p className="eyebrow">Verified Buyer Feedback</p>
          <h2 className="section-title">Trusted by builders & daily commuters</h2>
        </Reveal>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.06}>
              <article className="surface-card flex h-full flex-col justify-between p-6">
                <div>
                  <div className="flex gap-1 text-amber-400" aria-label="5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((s) => <Star key={s} size={14} className="fill-current" />)}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    “{t.quote}”
                  </p>
                </div>
                <div className="mt-5 border-t border-hairline pt-4">
                  <p className="text-sm font-bold text-ink">{t.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {t.role} · {t.product}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
