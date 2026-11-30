import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Truck, Zap, ShieldCheck, CheckCircle2 } from 'lucide-react';
import api, { errorMessage } from '../api';
import { useStore } from '../context/StoreContext';
import Breadcrumb from '../components/ui/Breadcrumb';

export default function Checkout() {
  const { cart, cartTotal, clearCart, user, pushToast } = useStore();
  const navigate = useNavigate();

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const [form, setForm] = useState({
    fullName: defaultAddr?.fullName || user?.name || '',
    phone: defaultAddr?.phone || user?.phone || '',
    address: defaultAddr?.address || '',
    city: defaultAddr?.city || '',
    postalCode: defaultAddr?.postalCode || ''
  });
  const [deliveryMethod, setDeliveryMethod] = useState('standard');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const shippingFee = deliveryMethod === 'express' ? 99 : 0;
  const grandTotal = cartTotal + shippingFee;

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'Recipient full name is required.';
    if (!/^[+\d\s-]{7,18}$/.test(form.phone.trim())) errs.phone = 'Enter a valid contact phone number.';
    if (form.address.trim().length < 5) errs.address = 'Enter your street address and flat/building number.';
    if (!form.city.trim()) errs.city = 'City is required.';
    if (!/^[A-Za-z0-9\s-]{4,10}$/.test(form.postalCode.trim())) errs.postalCode = 'Enter a valid postal code.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const applySavedAddress = (addr) => {
    setForm({
      fullName: addr.fullName,
      phone: addr.phone,
      address: addr.address,
      city: addr.city,
      postalCode: addr.postalCode
    });
    setFieldErrors({});
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setBusy(true);
    try {
      const { data } = await api.post('/orders', {
        items: cart.map((i) => ({ product: i._id, quantity: i.quantity })),
        shippingAddress: form,
        deliveryMethod,
        paymentMethod: 'cod'
      });
      clearCart();
      pushToast({
        tone: 'success',
        title: 'Order placed',
        description: `Order #${data._id.slice(-7).toUpperCase()} has been confirmed.`
      });
      navigate('/orders', { state: { placed: data._id } });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (!cart.length) {
    return (
      <main id="main-content" className="container-shell py-24 text-center">
        <p className="font-display text-2xl font-bold text-ink">Your cart is empty</p>
        <Link className="btn-primary mt-5" to="/products">
          Explore products
        </Link>
      </main>
    );
  }

  return (
    <main id="main-content" className="container-shell min-h-[75vh] py-10">
      <Breadcrumb items={[{ label: 'Shopping Bag', to: '/cart' }, { label: 'Checkout' }]} />
      <p className="eyebrow">Order Placement</p>
      <h1 className="section-title">Checkout</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <form onSubmit={submit} noValidate className="surface-card space-y-6 p-6 sm:p-8">
          {user?.addresses?.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Saved Addresses
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {user.addresses.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className="rounded-xl border border-hairline bg-subtle/50 px-3.5 py-2 text-left text-xs transition hover:border-brand"
                  >
                    <span className="font-bold text-ink">{addr.label}</span>
                    <span className="block text-[var(--text-muted)]">{addr.city} · {addr.postalCode}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <h2 className="font-display text-lg font-bold text-ink">1. Delivery Details</h2>
            {error && (
              <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                ['fullName', 'Full name', 'sm:col-span-1'],
                ['phone', 'Phone number', 'sm:col-span-1'],
                ['address', 'Street address', 'sm:col-span-2'],
                ['city', 'City', 'sm:col-span-1'],
                ['postalCode', 'Postal code', 'sm:col-span-1']
              ].map(([key, label, spanClass]) => (
                <div key={key} className={spanClass}>
                  <label htmlFor={`checkout-${key}`} className="form-label">
                    {label}
                  </label>
                  <input
                    id={`checkout-${key}`}
                    value={form[key]}
                    aria-invalid={Boolean(fieldErrors[key])}
                    aria-describedby={fieldErrors[key] ? `err-${key}` : undefined}
                    onChange={(e) => {
                      setForm({ ...form, [key]: e.target.value });
                      if (fieldErrors[key]) setFieldErrors({ ...fieldErrors, [key]: '' });
                    }}
                    className={`form-control mt-1.5 ${fieldErrors[key] ? 'border-red-500' : ''}`}
                  />
                  {fieldErrors[key] && (
                    <p id={`err-${key}`} className="mt-1 text-xs font-medium text-red-600">
                      {fieldErrors[key]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-hairline pt-5">
            <h2 className="font-display text-lg font-bold text-ink">2. Delivery Speed</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                ['standard', 'Standard Delivery', 'Free · 3–5 business days', Truck],
                ['express', 'Express Priority', '₹99 · 1–2 business days', Zap]
              ].map(([id, title, sub, Icon]) => (
                <label
                  key={id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    deliveryMethod === id
                      ? 'border-brand bg-brand-soft'
                      : 'border-hairline hover:border-brand/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="deliveryMethod"
                    checked={deliveryMethod === id}
                    onChange={() => setDeliveryMethod(id)}
                    className="mt-1 accent-[var(--brand-primary)]"
                  />
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                      <Icon size={15} className="text-brand" /> {title}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{sub}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="border-t border-hairline pt-5">
            <h2 className="font-display text-lg font-bold text-ink">3. Payment Method</h2>
            <div className="mt-3 flex items-start gap-3 rounded-xl border border-brand bg-brand-soft p-4">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-brand" />
              <div>
                <p className="text-sm font-bold text-ink">Cash on Delivery (Pay on arrival)</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  This educational store processes cash-on-delivery orders directly. No credit card or online payment gateway details are collected.
                </p>
              </div>
            </div>
          </div>

          <button type="submit" disabled={busy} className="btn-primary w-full py-3.5 text-base">
            {busy ? 'Confirming order…' : `Place order · ₹${grandTotal.toLocaleString('en-IN')}`}
          </button>
        </form>

        <aside className="surface-card h-fit p-6">
          <h2 className="font-display text-lg font-bold text-ink">Order summary</h2>
          <div className="mt-4 space-y-3">
            {cart.map((item) => (
              <div key={item._id} className="flex items-center justify-between gap-3 text-sm">
                <span className="line-clamp-1 text-[var(--text-secondary)]">
                  {item.name} × {item.quantity}
                </span>
                <span className="tabular-nums shrink-0 font-semibold text-ink">
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>

          <div className="my-4 border-t border-hairline" />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Subtotal</span>
              <span className="tabular-nums font-semibold text-ink">₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Delivery ({deliveryMethod})</span>
              <span className="tabular-nums font-semibold text-ink">
                {shippingFee === 0 ? 'Free' : `₹${shippingFee}`}
              </span>
            </div>
          </div>

          <div className="my-4 border-t border-hairline" />

          <div className="flex justify-between font-display text-xl font-bold text-ink">
            <span>Total</span>
            <span className="tabular-nums">₹{grandTotal.toLocaleString('en-IN')}</span>
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <ShieldCheck size={14} className="text-emerald-500" /> Verified inventory deduction upon confirmation
          </p>
        </aside>
      </div>
    </main>
  );
}
