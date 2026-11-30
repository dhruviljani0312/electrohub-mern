import { useState } from 'react';
import { Mail, MapPin, Clock, Send } from 'lucide-react';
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
  const [sent, setSent] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.includes('@') || form.message.trim().length < 8) {
      pushToast({ tone: 'error', title: 'Complete all fields', description: 'Provide a valid email and a brief message.' });
      return;
    }
    setSent(true);
    pushToast({
      tone: 'success',
      title: 'Support request recorded',
      description: 'Our hardware specialists respond within 1 business day.'
    });
    setForm({ ...form, message: '' });
  };

  return (
    <main id="main-content" className="container-shell py-10">
      <Breadcrumb items={[{ label: 'Support & Contact' }]} />

      <p className="eyebrow">Hardware Support</p>
      <h1 className="section-title">How can we help?</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <form onSubmit={submit} className="surface-card space-y-4 p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-ink">Send a message</h2>
          {sent && (
            <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
              Thanks! Your message has been logged for our support team.
            </p>
          )}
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
              <option>2-Year Hardware Warranty</option>
              <option>Bulk / Business Inquiry</option>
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
            [Mail, 'Support Desk', 'support@electrohub.dev'],
            [Clock, 'Response Hours', 'Mon–Sat · 9:00 AM – 7:00 PM IST'],
            [MapPin, 'Fulfillment Studio', 'SG Highway, Ahmedabad 380054']
          ].map(([Icon, title, val]) => (
            <div key={title} className="surface-card flex items-start gap-3.5 p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                <Icon size={18} />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">{title}</p>
                <p className="mt-1 text-sm font-semibold text-ink">{val}</p>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </main>
  );
}
