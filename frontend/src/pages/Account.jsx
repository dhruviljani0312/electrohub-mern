import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserRound, MapPin, Lock, Bell, Package, Heart, Trash2, Plus, ShieldCheck
} from 'lucide-react';
import api, { errorMessage } from '../api';
import { useStore } from '../context/StoreContext';
import Breadcrumb from '../components/ui/Breadcrumb';

export default function Account() {
  const { user, updateUser, wishlist, pushToast } = useStore();
  const [tab, setTab] = useState('profile');
  const [orders, setOrders] = useState([]);

  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  const [notificationPrefs, setNotificationPrefs] = useState({ email: true, sms: false });
  const [notificationPhone, setNotificationPhone] = useState(user?.phone || '');
  const [phoneVerified, setPhoneVerified] = useState(Boolean(user?.phoneVerified));
  const [notificationHistory, setNotificationHistory] = useState([]);
  const [savingNotifications, setSavingNotifications] = useState(false);

  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    postalCode: '',
    isDefault: false
  });
  const [savingAddr, setSavingAddr] = useState(false);

  useEffect(() => {
    api.get('/orders/mine')
      .then((res) => setOrders(res.data))
      .catch(() => {});
    api.get('/auth/notification-preferences')
      .then((res) => {
        setNotificationPrefs(res.data.preferences);
        setNotificationPhone(res.data.phone || '');
        setPhoneVerified(Boolean(res.data.phoneVerified));
      })
      .catch(() => {});
    api.get('/auth/notifications')
      .then((res) => setNotificationHistory(res.data))
      .catch(() => {});
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.patch('/auth/profile', profile);
      updateUser(data.user);
      pushToast({ tone: 'success', title: 'Profile updated' });
    } catch (err) {
      pushToast({ tone: 'error', title: 'Profile update failed', description: errorMessage(err) });
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      const { data } = await api.patch('/auth/password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      pushToast({ tone: 'success', title: 'Password updated', description: data.message });
    } catch (err) {
      pushToast({ tone: 'error', title: 'Password change failed', description: errorMessage(err) });
    } finally {
      setSavingPassword(false);
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const { data } = await api.post('/auth/addresses', addrForm);
      updateUser(data.user);
      setAddrForm({ label: 'Office', fullName: user?.name || '', phone: '', address: '', city: '', postalCode: '', isDefault: false });
      pushToast({ tone: 'success', title: 'Address saved' });
    } catch (err) {
      pushToast({ tone: 'error', title: 'Could not save address', description: errorMessage(err) });
    } finally {
      setSavingAddr(false);
    }
  };

  const deleteAddress = async (addressId) => {
    try {
      const { data } = await api.delete(`/auth/addresses/${addressId}`);
      updateUser(data.user);
      pushToast({ title: 'Address removed' });
    } catch (err) {
      pushToast({ tone: 'error', title: 'Could not remove address', description: errorMessage(err) });
    }
  };

  const saveNotifications = async (event) => {
    event.preventDefault();
    setSavingNotifications(true);
    try {
      const { data } = await api.put('/auth/notification-preferences', {
        ...notificationPrefs,
        phone: notificationPhone
      });
      setNotificationPhone(data.phone || '');
      setPhoneVerified(Boolean(data.phoneVerified));
      setNotificationPrefs(data.preferences);
      updateUser({ ...user, phone: data.phone, phoneVerified: Boolean(data.phoneVerified), notificationPreferences: data.preferences });
      pushToast({ tone: 'success', title: 'Notification preferences saved' });
    } catch (err) {
      pushToast({ tone: 'error', title: 'Could not save preferences', description: errorMessage(err) });
    } finally {
      setSavingNotifications(false);
    }
  };

  return (
    <main id="main-content" className="container-shell min-h-[75vh] py-10">
      <Breadcrumb items={[{ label: 'Customer Dashboard' }]} />

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
        <div>
          <p className="eyebrow">Customer Workspace</p>
          <h1 className="section-title">Welcome, {user?.name}</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{user?.email}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/orders" className="btn-secondary text-xs">
            <Package size={15} /> My Orders ({orders.length})
          </Link>
          <Link to="/wishlist" className="btn-secondary text-xs">
            <Heart size={15} /> Wishlist ({wishlist.length})
          </Link>
        </div>
      </div>

      {/* KPI Quick Strip */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="surface-card p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Total Orders</p>
          <p className="tabular-nums mt-2 font-display text-2xl font-bold text-ink">{orders.length}</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Saved Wishlist</p>
          <p className="tabular-nums mt-2 font-display text-2xl font-bold text-ink">{wishlist.length} items</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Saved Addresses</p>
          <p className="tabular-nums mt-2 font-display text-2xl font-bold text-ink">{user?.addresses?.length || 0}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-1.5">
          {[
            ['profile', 'Profile Settings', UserRound],
            ['addresses', 'Saved Addresses', MapPin],
            ['notifications', 'Notifications', Bell],
            ['security', 'Security & Password', Lock]
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                tab === id
                  ? 'bg-brand text-[var(--brand-on-primary)]'
                  : 'surface-card text-[var(--text-secondary)] hover:text-ink'
              }`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </aside>

        <section className="surface-card p-6 sm:p-8">
          {tab === 'profile' && (
            <form onSubmit={saveProfile} className="max-w-lg space-y-4">
              <h2 className="font-display text-xl font-bold text-ink">Profile details</h2>
              <label className="form-label">
                Full name
                <input
                  required
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="form-control mt-1.5"
                />
              </label>
              <label className="form-label">
                Email address (read-only)
                <input disabled value={user?.email || ''} className="form-control mt-1.5 opacity-60" />
              </label>
              <label className="form-label">
                Phone number
                <input
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="form-control mt-1.5"
                />
              </label>
              <button type="submit" disabled={savingProfile} className="btn-primary">
                {savingProfile ? 'Saving…' : 'Save changes'}
              </button>
            </form>
          )}

          {tab === 'addresses' && (
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-xl font-bold text-ink">Saved delivery addresses</h2>
                {user?.addresses?.length ? (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {user.addresses.map((addr) => (
                      <div key={addr._id} className="rounded-xl border border-hairline p-4">
                        <div className="flex items-center justify-between">
                          <span className="rounded-md bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand">
                            {addr.label} {addr.isDefault ? '· Default' : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteAddress(addr._id)}
                            aria-label={`Remove ${addr.label} address`}
                            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                        <p className="mt-2 font-semibold text-ink">{addr.fullName}</p>
                        <p className="mt-1 text-xs text-[var(--text-secondary)]">
                          {addr.address}, {addr.city} - {addr.postalCode}
                        </p>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">{addr.phone}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-[var(--text-muted)]">No saved addresses yet.</p>
                )}
              </div>

              <form onSubmit={addAddress} className="border-t border-hairline pt-6">
                <h3 className="font-display text-lg font-bold text-ink">Add new address</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    ['label', 'Address label (Home / Office)'],
                    ['fullName', 'Recipient name'],
                    ['phone', 'Phone number'],
                    ['city', 'City'],
                    ['address', 'Street address'],
                    ['postalCode', 'Postal code']
                  ].map(([k, label]) => (
                    <label key={k} className="form-label">
                      {label}
                      <input
                        required
                        value={addrForm[k]}
                        onChange={(e) => setAddrForm({ ...addrForm, [k]: e.target.value })}
                        className="form-control mt-1"
                      />
                    </label>
                  ))}
                </div>
                <label className="mt-3 flex items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={addrForm.isDefault}
                    onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  Set as default delivery address
                </label>
                <button type="submit" disabled={savingAddr} className="btn-primary mt-4">
                  <Plus size={15} /> {savingAddr ? 'Saving…' : 'Save address'}
                </button>
              </form>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="space-y-8">
              <form onSubmit={saveNotifications} className="max-w-lg space-y-4">
                <h2 className="font-display text-xl font-bold text-ink">Notification preferences</h2>
                <label className="form-label">
                  SMS phone number
                  <input
                    value={notificationPhone}
                    onChange={(event) => setNotificationPhone(event.target.value)}
                    placeholder="+91 98765 43210"
                    className="form-control mt-1.5"
                  />
                </label>
                <p className="text-xs text-[var(--text-muted)]">
                  {phoneVerified ? 'Phone number marked verified.' : 'Phone verification is required before SMS delivery.'}
                </p>
                <label className="flex items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={notificationPrefs.email}
                    onChange={(event) => setNotificationPrefs({ ...notificationPrefs, email: event.target.checked })}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  Email order notifications
                </label>
                <label className="flex items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={notificationPrefs.sms}
                    onChange={(event) => setNotificationPrefs({ ...notificationPrefs, sms: event.target.checked })}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  SMS order notifications
                </label>
                <button type="submit" disabled={savingNotifications} className="btn-primary">
                  {savingNotifications ? 'Saving…' : 'Save preferences'}
                </button>
              </form>

              <div className="border-t border-hairline pt-6">
                <h3 className="font-display text-lg font-bold text-ink">Notification history</h3>
                <div className="mt-3 space-y-3">
                  {notificationHistory.length ? notificationHistory.map((item) => (
                    <div key={item._id} className="flex items-center justify-between gap-3 rounded-xl border border-hairline p-4">
                      <div>
                        <p className="text-sm font-semibold capitalize text-ink">
                          {item.event} · {item.channel}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                          {item.status}{item.error ? ` · ${item.error}` : ''} · {new Date(item.createdAt).toLocaleString()}
                        </p>
                      </div>
                      {item.order && <Link to="/orders" className="text-xs font-semibold text-brand hover:underline">View order →</Link>}
                    </div>
                  )) : (
                    <p className="text-sm text-[var(--text-muted)]">No notification attempts recorded yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'security' && (
            <form onSubmit={changePassword} className="max-w-lg space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} className="text-emerald-500" />
                <h2 className="font-display text-xl font-bold text-ink">Change password</h2>
              </div>
              <label className="form-label">
                Current password
                <input
                  type="password"
                  required
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                  className="form-control mt-1.5"
                />
              </label>
              <label className="form-label">
                New password (min 6 characters)
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  className="form-control mt-1.5"
                />
              </label>
              <button type="submit" disabled={savingPassword} className="btn-primary">
                {savingPassword ? 'Updating…' : 'Update password'}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
