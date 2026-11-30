import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductImage from '../components/ProductImage';
import Breadcrumb from '../components/ui/Breadcrumb';

export default function Cart() {
  const { cart, cartTotal, updateQty, removeFromCart } = useStore();
  const navigate = useNavigate();

  const totalSavings = cart.reduce((sum, item) => {
    const diff = item.originalPrice > item.price ? item.originalPrice - item.price : 0;
    return sum + diff * item.quantity;
  }, 0);

  return (
    <main id="main-content" className="container-shell min-h-[70vh] py-10">
      <Breadcrumb items={[{ label: 'Shopping Bag' }]} />
      <p className="eyebrow">Your Bag</p>
      <h1 className="section-title">Shopping cart</h1>

      {!cart.length ? (
        <div className="surface-card mt-8 py-20 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand">
            <ShoppingBag size={24} />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-ink">Your shopping bag is empty</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Explore GaN chargers, studio audio, and desk essentials to get started.
          </p>
          <Link to="/products" className="btn-primary mt-6">
            Browse products <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {cart.map((item) => (
              <article key={item._id} className="surface-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <Link to={`/products/${item._id}`} className="shrink-0">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    className="h-24 w-24 rounded-xl bg-subtle object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {item.brand || item.category}
                  </p>
                  <Link to={`/products/${item._id}`} className="font-display text-base font-bold text-ink hover:text-brand">
                    {item.name}
                  </Link>
                  <p className="tabular-nums mt-1 text-sm font-semibold text-ink">
                    ₹{item.price.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex h-10 items-center rounded-xl border border-hairline bg-subtle/40">
                    <button
                      type="button"
                      aria-label={`Decrease quantity for ${item.name}`}
                      onClick={() => updateQty(item._id, item.quantity - 1)}
                      className="grid h-full w-9 place-items-center text-ink hover:text-brand"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="tabular-nums w-8 text-center text-sm font-bold text-ink">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity for ${item.name}`}
                      onClick={() => updateQty(item._id, item.quantity + 1)}
                      className="grid h-full w-9 place-items-center text-ink hover:text-brand"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <p className="tabular-nums w-24 text-right font-display text-base font-bold text-ink">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </p>

                  <button
                    type="button"
                    aria-label={`Remove ${item.name} from bag`}
                    onClick={() => removeFromCart(item._id)}
                    className="grid h-9 w-9 place-items-center rounded-lg text-[var(--text-muted)] transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            ))}
          </div>

          <aside className="surface-card h-fit p-6">
            <h2 className="font-display text-lg font-bold text-ink">Order summary</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Subtotal</span>
                <span className="tabular-nums font-semibold text-ink">₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
              {totalSavings > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Catalog savings</span>
                  <span className="tabular-nums font-semibold">-₹{totalSavings.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Standard shipping</span>
                <span className="font-semibold text-emerald-600">Free</span>
              </div>
            </div>

            <div className="my-5 border-t border-hairline" />

            <div className="flex justify-between font-display text-lg font-bold text-ink">
              <span>Estimated Total</span>
              <span className="tabular-nums">₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="btn-primary mt-6 w-full"
            >
              Proceed to checkout <ArrowRight size={16} />
            </button>

            <Link to="/products" className="btn-secondary mt-2.5 w-full">
              Continue shopping
            </Link>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[var(--text-muted)]">
              <ShieldCheck size={14} className="text-emerald-500" /> Stock validated on order placement
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}
