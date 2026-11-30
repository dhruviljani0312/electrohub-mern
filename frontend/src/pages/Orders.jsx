import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Package, Truck, CheckCircle2, Clock, XCircle, Eye } from 'lucide-react';
import api, { errorMessage } from '../api';
import Breadcrumb from '../components/ui/Breadcrumb';
import Modal from '../components/ui/Modal';
import ProductImage from '../components/ProductImage';
import { OrderSkeleton } from '../components/ui/Skeleton';

const STEPS = ['Placed', 'Processing', 'Shipped', 'Delivered'];

const statusTone = {
  Placed: 'bg-slate-100 text-slate-700',
  Processing: 'bg-amber-100 text-amber-800',
  Shipped: 'bg-indigo-100 text-indigo-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
  Cancelled: 'bg-red-100 text-red-700'
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeOrder, setActiveOrder] = useState(null);
  const location = useLocation();

  useEffect(() => {
    setLoading(true);
    api.get('/orders/mine')
      .then((r) => setOrders(r.data))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main id="main-content" className="container-shell min-h-[70vh] py-10">
      <Breadcrumb items={[{ label: 'Account', to: '/account' }, { label: 'Orders & Tracking' }]} />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Order Tracking</p>
          <h1 className="section-title">Order history</h1>
        </div>
        <Link to="/products" className="btn-secondary text-xs">
          Shop more gear
        </Link>
      </div>

      {location.state?.placed && (
        <div role="status" className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 size={18} />
          Order #{String(location.state.placed).slice(-7).toUpperCase()} placed successfully! Track its live status below.
        </div>
      )}

      {error && (
        <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-8">
        {loading ? (
          <OrderSkeleton />
        ) : orders.length ? (
          <div className="space-y-4">
            {orders.map((order) => {
              const stepIdx = STEPS.indexOf(order.status);
              const isCancelled = order.status === 'Cancelled';

              return (
                <article key={order._id} className="surface-card p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-display text-base font-bold text-ink">
                          Order #{order._id.slice(-7).toUpperCase()}
                        </h2>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusTone[order.status] || statusTone.Placed}`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        Placed {new Date(order.createdAt).toLocaleString()} · {order.deliveryMethod === 'express' ? 'Express Priority' : 'Standard Shipping'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <p className="tabular-nums font-display text-lg font-bold text-ink">
                        ₹{order.total.toLocaleString('en-IN')}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveOrder(order)}
                        className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs"
                      >
                        <Eye size={14} /> Track & details
                      </button>
                    </div>
                  </div>

                  {/* Tracking Progress Bar */}
                  {!isCancelled ? (
                    <div className="mt-5 grid grid-cols-4 gap-2">
                      {STEPS.map((step, idx) => {
                        const completed = idx <= stepIdx;
                        return (
                          <div key={step} className="space-y-1.5">
                            <div className={`h-1.5 rounded-full transition ${completed ? 'bg-brand' : 'bg-subtle'}`} />
                            <p className={`text-[11px] font-semibold ${completed ? 'text-ink' : 'text-[var(--text-muted)]'}`}>
                              {step}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-red-600">
                      <XCircle size={15} /> This order was cancelled.
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-hairline pt-4">
                    {order.items.map((item, idx) => (
                      <span key={idx} className="rounded-lg bg-subtle px-2.5 py-1 text-xs font-medium text-ink">
                        {item.name} × {item.quantity}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          !error && (
            <div className="surface-card py-20 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand">
                <Package size={24} />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-ink">No orders yet</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Your order status and its recorded updates will appear here after checkout.
              </p>
              <Link to="/products" className="btn-primary mt-6">
                Start shopping
              </Link>
            </div>
          )
        )}
      </div>

      <Modal
        open={Boolean(activeOrder)}
        onClose={() => setActiveOrder(null)}
        title={activeOrder ? `Order #${activeOrder._id.slice(-7).toUpperCase()}` : ''}
        subtitle={activeOrder ? `Status: ${activeOrder.status}` : ''}
      >
        {activeOrder && (
          <div className="space-y-5 text-sm">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Items</h3>
              <div className="mt-2 divide-y divide-hairline rounded-xl border border-hairline">
                {activeOrder.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 p-3">
                    <div className="flex items-center gap-3">
                      {item.image && (
                        <ProductImage src={item.image} alt={item.name} className="h-11 w-11 rounded-lg object-cover" />
                      )}
                      <div>
                        <p className="font-semibold text-ink">{item.name}</p>
                        <p className="text-xs text-[var(--text-muted)]">Qty {item.quantity}</p>
                      </div>
                    </div>
                    <span className="tabular-nums font-bold text-ink">
                      ₹{((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {activeOrder.shippingAddress && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Shipping Address</h3>
                <p className="mt-1.5 text-[var(--text-secondary)]">
                  {activeOrder.shippingAddress.fullName} ({activeOrder.shippingAddress.phone})<br />
                  {activeOrder.shippingAddress.address}, {activeOrder.shippingAddress.city} - {activeOrder.shippingAddress.postalCode}
                </p>
              </div>
            )}

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Activity Timeline</h3>
              <div className="mt-2 space-y-2.5">
                {(activeOrder.statusHistory?.length
                  ? activeOrder.statusHistory
                  : [{ status: activeOrder.status, note: 'Order recorded', at: activeOrder.createdAt }]
                ).map((entry, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    {entry.status === 'Shipped' ? (
                      <Truck size={15} className="mt-0.5 text-brand" />
                    ) : (
                      <Clock size={15} className="mt-0.5 text-emerald-500" />
                    )}
                    <div>
                      <p className="font-semibold text-ink">{entry.status}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {entry.note} · {new Date(entry.at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </main>
  );
}
