import { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, AreaChart, Area
} from 'recharts';
import {
  BarChart3, Package, ShoppingCart, Users, AlertTriangle, Plus, Pencil, Trash2,
  Download, Search, CheckCircle2, Eye
} from 'lucide-react';
import api, { errorMessage } from '../api';
import { useStore } from '../context/StoreContext';
import Breadcrumb from '../components/ui/Breadcrumb';
import Modal from '../components/ui/Modal';
import AnimatedCounter from '../components/ui/AnimatedCounter';
import { DashboardSkeleton } from '../components/ui/Skeleton';

const EMPTY_PRODUCT = {
  name: '',
  brand: 'ElectroHub',
  description: '',
  category: 'Audio',
  price: '',
  originalPrice: '',
  image: '',
  stock: '',
  badge: '',
  featured: false
};

const CATEGORIES = ['Audio', 'Chargers', 'Cables', 'Computer', 'Power', 'Wearables'];
const ORDER_STATUSES = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function Admin() {
  const { pushToast } = useStore();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const [productSearch, setProductSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('All');

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [savingProduct, setSavingProduct] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pRes, oRes, uRes, aRes] = await Promise.all([
        api.get('/products'),
        api.get('/admin/orders'),
        api.get('/admin/users'),
        api.get('/admin/analytics')
      ]);
      setProducts(pRes.data);
      setOrders(oRes.data);
      setUsers(uRes.data);
      setAnalytics(aRes.data);
    } catch (err) {
      pushToast({ tone: 'error', title: 'Failed to load admin data', description: errorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setProductModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      brand: p.brand || 'ElectroHub',
      description: p.description,
      category: p.category,
      price: p.price,
      originalPrice: p.originalPrice || '',
      image: p.image,
      stock: p.stock,
      badge: p.badge || '',
      featured: Boolean(p.featured)
    });
    setProductModalOpen(true);
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : 0,
        stock: Number(form.stock)
      };
      if (editingId) {
        await api.put(`/admin/products/${editingId}`, payload);
        pushToast({ tone: 'success', title: 'Product updated' });
      } else {
        await api.post('/admin/products', payload);
        pushToast({ tone: 'success', title: 'Product created' });
      }
      setProductModalOpen(false);
      await loadAll();
    } catch (err) {
      pushToast({ tone: 'error', title: 'Save failed', description: errorMessage(err) });
    } finally {
      setSavingProduct(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/products/${deleteTarget._id}`);
      pushToast({ tone: 'success', title: 'Product deleted', description: deleteTarget.name });
      setDeleteTarget(null);
      await loadAll();
    } catch (err) {
      pushToast({ tone: 'error', title: 'Delete failed', description: errorMessage(err) });
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.patch(`/admin/orders/${orderId}`, { status });
      pushToast({ tone: 'success', title: 'Order status updated', description: `Marked as ${status}` });
      await loadAll();
    } catch (err) {
      pushToast({ tone: 'error', title: 'Status update failed', description: errorMessage(err) });
    }
  };

  const exportCsv = () => {
    const header = ['OrderID', 'Customer', 'Email', 'Status', 'Total', 'Date'];
    const rows = orders.map((o) => [
      o._id,
      `"${(o.user?.name || 'Customer').replace(/"/g, '""')}"`,
      o.user?.email || '',
      o.status,
      o.total,
      new Date(o.createdAt).toISOString()
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `electrohub-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast({ tone: 'success', title: 'Exported CSV report' });
  };

  const filteredProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
          (p.brand || '').toLowerCase().includes(productSearch.toLowerCase()) ||
          p.category.toLowerCase().includes(productSearch.toLowerCase())
      ),
    [products, productSearch]
  );

  const filteredOrders = useMemo(
    () => (orderFilter === 'All' ? orders : orders.filter((o) => o.status === orderFilter)),
    [orders, orderFilter]
  );

  if (loading && !analytics) return <DashboardSkeleton />;

  const summary = analytics?.summary || {
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    lowStockCount: 0
  };

  return (
    <main id="main-content" className="container-shell min-h-[80vh] py-10">
      <Breadcrumb items={[{ label: 'Admin Studio' }]} />

      <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Operations & Analytics</p>
          <h1 className="section-title">Admin Studio</h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={exportCsv} className="btn-secondary text-xs">
            <Download size={15} /> Export Orders CSV
          </button>
          <button type="button" onClick={openCreateModal} className="btn-primary text-xs">
            <Plus size={15} /> Add Product
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <span>Gross Revenue</span>
            <BarChart3 size={16} className="text-brand" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-ink">
            <AnimatedCounter value={summary.totalRevenue} prefix="₹" />
          </p>
          <p className="mt-1 text-xs text-emerald-600">Excluding cancelled orders</p>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <span>Total Orders</span>
            <ShoppingCart size={16} className="text-brand" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-ink">
            <AnimatedCounter value={summary.totalOrders} />
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Live fulfillment queue</p>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <span>Customers</span>
            <Users size={16} className="text-brand" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-ink">
            <AnimatedCounter value={summary.totalCustomers} />
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">{summary.totalProducts} catalog SKUs</p>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <span>Low-Stock Alerts</span>
            <AlertTriangle size={16} className={summary.lowStockCount ? 'text-amber-500' : 'text-emerald-500'} />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-ink">
            <AnimatedCounter value={summary.lowStockCount} />
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">SKUs with ≤ 10 units</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div role="tablist" aria-label="Admin sections" className="mt-7 flex flex-wrap gap-2">
        {[
          ['overview', 'Overview & Analytics', BarChart3],
          ['products', `Products (${products.length})`, Package],
          ['orders', `Orders (${orders.length})`, ShoppingCart],
          ['customers', `Users (${users.length})`, Users]
        ].map(([id, label, Icon]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === id
                ? 'bg-brand text-white'
                : 'surface-card text-[var(--text-secondary)] hover:text-ink'
            }`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="surface-card p-5">
              <h2 className="font-display text-base font-bold text-ink">Revenue Trend</h2>
              <p className="text-xs text-[var(--text-muted)]">Daily non-cancelled revenue (₹)</p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics?.revenueTimeline || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="revenue" stroke="#5B4BFF" fill="rgba(91,75,255,0.18)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="surface-card p-5">
              <h2 className="font-display text-base font-bold text-ink">Inventory Stock by Category</h2>
              <p className="text-xs text-[var(--text-muted)]">Available units across product lines</p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.categoryBreakdown || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                    <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="stock" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="surface-card p-5">
              <h2 className="font-display text-base font-bold text-ink">Low-Stock Inventory Alerts</h2>
              <div className="mt-4 space-y-2.5">
                {analytics?.lowStockProducts?.length ? (
                  analytics.lowStockProducts.map((p) => (
                    <div key={p._id} className="flex items-center justify-between gap-3 rounded-xl border border-hairline p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{p.name}</p>
                        <p className="text-xs text-[var(--text-muted)]">{p.category} · {p.brand || 'ElectroHub'}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                          {p.stock} left
                        </span>
                        <button type="button" onClick={() => openEditModal(p)} className="text-xs font-semibold text-brand hover:underline">
                          Restock
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="flex items-center gap-2 text-sm text-emerald-600">
                    <CheckCircle2 size={16} /> All SKUs are well stocked.
                  </p>
                )}
              </div>
            </div>

            <div className="surface-card p-5">
              <h2 className="font-display text-base font-bold text-ink">Order Pipeline Breakdown</h2>
              <div className="mt-4 space-y-2.5">
                {(analytics?.ordersByStatus || []).map((row) => (
                  <div key={row.status} className="flex items-center justify-between rounded-xl bg-subtle/50 px-4 py-2.5 text-sm">
                    <span className="font-medium text-ink">{row.status}</span>
                    <span className="tabular-nums font-display font-bold text-brand">{row.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="surface-card mt-6 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full max-w-xs">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Filter SKUs by name, brand…"
                aria-label="Filter admin products"
                className="form-control pl-9"
              />
            </div>
            <button type="button" onClick={openCreateModal} className="btn-primary text-xs">
              <Plus size={14} /> New Product
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-hairline text-xs uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="py-3 pr-4">Product</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Price</th>
                  <th className="py-3 pr-4">Stock</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredProducts.map((p) => (
                  <tr key={p._id} className="hover:bg-subtle/30">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="h-11 w-11 rounded-lg bg-subtle object-cover" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{p.name}</p>
                          <p className="text-xs text-[var(--text-muted)]">{p.brand || 'ElectroHub'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-[var(--text-secondary)]">{p.category}</td>
                    <td className="tabular-nums py-3 pr-4 font-semibold text-ink">₹{p.price.toLocaleString('en-IN')}</td>
                    <td className="py-3 pr-4">
                      <span className={`tabular-nums rounded-md px-2 py-0.5 text-xs font-bold ${
                        p.stock <= 10 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          aria-label={`Edit ${p.name}`}
                          className="rounded-lg border border-hairline p-2 text-ink hover:border-brand hover:text-brand"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          aria-label={`Delete ${p.name}`}
                          className="rounded-lg border border-hairline p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="surface-card mt-6 p-5">
          <div className="mb-4 flex flex-wrap gap-2">
            {['All', ...ORDER_STATUSES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setOrderFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  orderFilter === st ? 'bg-brand text-white' : 'bg-subtle text-[var(--text-secondary)]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-hairline text-xs uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="py-3 pr-4">Order</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-ink">#{o._id.slice(-7).toUpperCase()}</p>
                      <p className="text-xs text-[var(--text-muted)]">{new Date(o.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-ink">{o.user?.name || 'Customer'}</p>
                      <p className="text-xs text-[var(--text-muted)]">{o.user?.email}</p>
                    </td>
                    <td className="tabular-nums py-3 pr-4 font-bold text-ink">₹{o.total.toLocaleString('en-IN')}</td>
                    <td className="py-3 pr-4">
                      <select
                        aria-label={`Status for order ${o._id.slice(-7).toUpperCase()}`}
                        value={o.status}
                        onChange={(e) => updateOrderStatus(o._id, e.target.value)}
                        className="form-control min-h-[36px] w-auto py-1 text-xs"
                      >
                        {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(o)}
                        className="btn-secondary min-h-[36px] px-3 py-1 text-xs"
                      >
                        <Eye size={13} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'customers' && (
        <div className="surface-card mt-6 overflow-x-auto p-5">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b border-hairline text-xs uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Orders</th>
                <th className="py-3 text-right">Total Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-3 pr-4 font-semibold text-ink">{u.name}</td>
                  <td className="py-3 pr-4 text-[var(--text-secondary)]">{u.email}</td>
                  <td className="py-3 pr-4">
                    <span className={`rounded-md px-2 py-0.5 text-xs font-bold uppercase ${
                      u.role === 'admin' ? 'bg-brand-soft text-brand' : 'bg-subtle text-[var(--text-secondary)]'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="tabular-nums py-3 pr-4">{u.orderCount || 0}</td>
                  <td className="tabular-nums py-3 text-right font-bold text-ink">
                    ₹{(u.totalSpent || 0).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Product Modal */}
      <Modal
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingId ? 'Edit Product' : 'Add New Product'}
        subtitle="Changes publish immediately to the MongoDB storefront catalog."
      >
        <form onSubmit={saveProduct} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="form-label sm:col-span-2">
              Product name
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="form-control mt-1" />
            </label>
            <label className="form-label">
              Brand
              <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="form-control mt-1" />
            </label>
            <label className="form-label">
              Category
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="form-control mt-1">
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="form-label">
              Selling Price (₹)
              <input required type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="form-control mt-1" />
            </label>
            <label className="form-label">
              Compare-at Price (₹)
              <input type="number" min="0" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} className="form-control mt-1" />
            </label>
            <label className="form-label">
              Stock Units
              <input required type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="form-control mt-1" />
            </label>
            <label className="form-label">
              Badge
              <select value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} className="form-control mt-1">
                <option value="">None</option>
                <option value="Bestseller">Bestseller</option>
                <option value="New">New</option>
                <option value="Trending">Trending</option>
                <option value="Sale">Sale</option>
              </select>
            </label>
            <label className="form-label sm:col-span-2">
              Image URL
              <input required value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="form-control mt-1" />
            </label>
            <label className="form-label sm:col-span-2">
              Description
              <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="form-control mt-1 min-h-[84px]" />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="h-4 w-4 accent-[var(--brand-primary)]" />
            Highlight as featured product
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setProductModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={savingProduct} className="btn-primary">
              {savingProduct ? 'Saving…' : editingId ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Accessible Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete product?"
        subtitle="This removes the item permanently from MongoDB."
      >
        <p className="text-sm text-[var(--text-secondary)]">
          Are you sure you want to delete <strong className="text-ink">{deleteTarget?.name}</strong>?
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteTarget(null)} className="btn-secondary">Cancel</button>
          <button type="button" onClick={confirmDelete} className="btn-primary bg-red-600 hover:bg-red-700">
            Delete product
          </button>
        </div>
      </Modal>

      {/* Admin Order Detail Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order #${selectedOrder._id.slice(-7).toUpperCase()}` : ''}
        subtitle={selectedOrder ? `${selectedOrder.user?.name || 'Customer'} · ₹${selectedOrder.total}` : ''}
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="space-y-2">
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between border-b border-hairline pb-2">
                  <span>{item.name} × {item.quantity}</span>
                  <span className="tabular-nums font-bold">₹{((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
            {selectedOrder.shippingAddress && (
              <p className="text-xs text-[var(--text-secondary)]">
                Ship to: {selectedOrder.shippingAddress.fullName}, {selectedOrder.shippingAddress.address}, {selectedOrder.shippingAddress.city} ({selectedOrder.shippingAddress.postalCode})
              </p>
            )}
          </div>
        )}
      </Modal>
    </main>
  );
}
