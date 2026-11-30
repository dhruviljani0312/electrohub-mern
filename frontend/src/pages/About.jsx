import { Link } from 'react-router-dom';
import { Cpu, ShieldCheck, Zap, ArrowRight } from 'lucide-react';
import Breadcrumb from '../components/ui/Breadcrumb';

export default function About() {
  return (
    <main id="main-content" className="container-shell py-10">
      <Breadcrumb items={[{ label: 'About ElectroHub' }]} />

      <div className="hero-bg rounded-3xl p-8 text-white sm:p-12">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-mint-bright">
          Our Engineering Standard
        </span>
        <h1 className="mt-3 max-w-2xl font-display text-3xl font-bold sm:text-5xl">
          Hardware accessories built around clarity, thermals, and longevity.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          ElectroHub curates verified chargers, braided cables, acoustic audio gear, and workstation peripherals so you never have to gamble on generic electronics.
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[
          [Zap, 'GaN III Power Efficiency', 'Compact power delivery adapters vetted for cooler thermal operation and universal USB-C PD compatibility.'],
          [Cpu, 'Transparent Specifications', 'Every SKU lists verified driver sizes, wattage ratings, materials, and real-time warehouse stock levels.'],
          [ShieldCheck, '2-Year Hardware Care', 'Straightforward warranty coverage backed by our support team and tracked order milestones.']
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
