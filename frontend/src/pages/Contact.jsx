import { useState } from 'react';
import { Cpu, Package, Send, UserRound, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import Breadcrumb from '../components/ui/Breadcrumb';

export default function Contact() {
  const { user, pushToast } = useStore();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    topic: 'Order & Delivery',
    message: ''
  });
  const submit = (e) => {
    e.preventDefault();
    pushToast({
      tone: 'error',
      title: 'Message not sent',
      description: 'Contact form delivery is not configured. Your message was not sent or stored.'
    });
  };

  return (
    <main id="main-content" className="container-shell py-10">
      <Breadcrumb items={[{ label: 'Support & Contact' }]} />

      <p className="eyebrow">Hardware Support</p>
      <h1 className="section-title">How can we help?</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <form onSubmit={submit} className="surface-card space-y-4 p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-ink">Send a message</h2>
          <p role="status" className="rounded-xl border border-hairline bg-subtle/60 p-3 text-sm text-[var(--text-secondary)]">
            This form is not connected to a support inbox yet. Your message will remain in this browser and will not be sent.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="form-label">
              Your name
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="form-control mt-1.5" />
            </label>
            <label className="form-label">
              Email address
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="form-control mt-1.5" />
            </label>
          </div>
          <label className="form-label">
            Topic
            <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="form-control mt-1.5">
              <option>Order & Delivery</option>
              <option>Device Compatibility</option>
              <option>Product availability</option>
              <option>Other question</option>
            </select>
          </label>
          <label className="form-label">
            Message
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Include your order ID or device model if applicable…"
              className="form-control mt-1.5 min-h-[120px]"
            />
          </label>
          <button type="submit" className="btn-primary">
            <Send size={15} /> Send message
          </button>
        </form>

        <aside className="space-y-4">
          {[
            [Package, 'Order status', 'Review recorded updates for orders placed through your account.', '/orders'],
            [Cpu, 'Product information', 'Check listed specifications and availability in the catalog.', '/products'],
            [UserRound, 'Account settings', 'Manage your profile and saved delivery addresses.', '/account']
          ].map(([Icon, title, val, to]) => (
            <Link key={title} to={to} className="surface-card flex items-start gap-3.5 p-5 transition hover:border-brand">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">{title}</p>
                <p className="mt-1 text-sm font-semibold text-ink">{val}</p>
              </div>
              <ArrowRight size={16} className="mt-1 shrink-0 text-[var(--text-muted)]" />
            </Link>
          ))}
        </aside>
      </div>
    </main>
  );
}
