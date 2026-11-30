import { Link } from 'react-router-dom';
import { Cpu, Zap, ArrowRight, PackageCheck } from 'lucide-react';
import Breadcrumb from '../components/ui/Breadcrumb';

export default function About() {
  return (
    <main id="main-content" className="container-shell py-10">
      <Breadcrumb items={[{ label: 'About ElectroHub' }]} />

      <div className="hero-bg rounded-3xl p-8 text-white sm:p-12">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-300">
          About ElectroHub
        </span>
        <h1 className="mt-3 max-w-2xl font-display text-3xl font-bold sm:text-5xl">
          Everyday accessories for the devices you rely on.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Browse chargers, braided cables, audio gear, and workstation accessories with product details and availability shown in the catalog.
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[
          [Zap, 'Browse by category', 'Find chargers, audio, cables, power, computer accessories, and wearables in one catalog.'],
          [Cpu, 'Product details', 'Review the listed descriptions, prices, specifications, and availability before ordering.'],
          [PackageCheck, 'Order management', 'Signed-in customers can review their order status and recorded updates in their account.']
        ].map(([Icon, title, body]) => (
          <article key={title} className="surface-card p-6">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand">
              <Icon size={20} />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold text-ink">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{body}</p>
          </article>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/products" className="btn-primary">
          Browse catalog <ArrowRight size={16} />
        </Link>
        <Link to="/contact" className="btn-secondary">
          Contact support
        </Link>
      </div>
    </main>
  );
}
