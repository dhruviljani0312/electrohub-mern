import { Link } from 'react-router-dom';
import { Zap, ShieldCheck, Truck, Headphones, ArrowRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-hairline bg-surface">
      <div className="container-shell py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            <Link to="/" className="flex items-center gap-2.5 font-display text-xl font-bold text-ink">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-[var(--brand-on-primary)]">
                <Zap size={19} />
              </span>
              <span>
                electro<span className="text-brand">hub.</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--text-secondary)]">
              Shop charging, audio, and workspace accessories across the ElectroHub catalog.
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Truck size={14} className="text-brand" /> Delivery options at checkout
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-emerald-500" /> Stock shown on products
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Headphones size={14} className="text-brand" /> Order status in your account
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink">Shop Gear</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--text-secondary)]">
              {['Audio', 'Chargers', 'Cables', 'Computer', 'Power', 'Wearables'].map((c) => (
                <li key={c}>
                  <Link to={`/products?category=${c}`} className="transition hover:text-brand">
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink">Company</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--text-secondary)]">
              <li><Link to="/about" className="transition hover:text-brand">About ElectroHub</Link></li>
              <li><Link to="/contact" className="transition hover:text-brand">Support & Contact</Link></li>
              <li><Link to="/orders" className="transition hover:text-brand">Track Your Order</Link></li>
              <li><Link to="/wishlist" className="transition hover:text-brand">Saved Wishlist</Link></li>
              <li><Link to="/account" className="transition hover:text-brand">Customer Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink">Explore ElectroHub</h3>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              Browse the live catalog for current products, pricing, and availability.
            </p>
            <Link to="/products" className="btn-secondary mt-4">
              Browse products <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-hairline pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} ElectroHub Hardware Studio. Built on MongoDB, Express, React & Node.js.</p>
          <p>Cash-on-delivery demo checkout · Zero card data collected</p>
        </div>
      </div>
    </footer>
  );
}
