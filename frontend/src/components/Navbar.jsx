import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag, Zap, Menu, X, Heart, Search, Sun, Moon,
  ChevronDown, UserRound, Package, Shield, LogOut
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import SearchCommandModal from './ui/SearchCommandModal';

const categories = ['Audio', 'Chargers', 'Cables', 'Computer', 'Power', 'Wearables'];

export default function Navbar() {
  const {
    user, logout, cartCount, wishlist, theme, toggleTheme, searchOpen, setSearchOpen
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const catRef = useRef(null);
  const accountRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setCatOpen(false);
        setAccountOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) setCatOpen(false);
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, [setSearchOpen]);

  const signOut = () => {
    logout();
    setAccountOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--brand-on-primary)]"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-50 border-b border-hairline bg-[color-mix(in_srgb,var(--bg-surface)_88%,transparent)] backdrop-blur-xl">
        <div className="container-shell flex h-[72px] items-center justify-between gap-3">
          <div className="flex items-center gap-3 lg:gap-8">
            <Link
              to="/"
              className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-ink sm:text-xl"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-[var(--brand-on-primary)] shadow-soft">
                <Zap size={19} />
              </span>
              <span>
                electro<span className="text-brand">hub.</span>
              </span>
            </Link>

            <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
              <NavLink
                to="/products"
                className={({ isActive }) => `navlink ${isActive ? 'navlink-active' : ''}`}
              >
                Shop
              </NavLink>

              <div className="relative" ref={catRef}>
                <button
                  type="button"
                  onClick={() => setCatOpen((o) => !o)}
                  aria-expanded={catOpen}
                  className="navlink inline-flex items-center gap-1 py-2"
                >
                  Categories
                  <ChevronDown size={15} className={`transition-transform duration-150 ${catOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {catOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.15 }}
                      className="surface-card absolute left-0 top-full mt-2 w-56 p-2 shadow-elevated"
                    >
                      {categories.map((cat) => (
                        <Link
                          key={cat}
                          to={`/products?category=${encodeURIComponent(cat)}`}
                          onClick={() => setCatOpen(false)}
                          className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-ink transition hover:bg-subtle hover:text-brand"
                        >
                          <span>{cat}</span>
                          <span className="text-xs text-[var(--text-muted)]">→</span>
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <NavLink
                to="/about"
                className={({ isActive }) => `navlink ${isActive ? 'navlink-active' : ''}`}
              >
                About
              </NavLink>
              <NavLink
                to="/contact"
                className={({ isActive }) => `navlink ${isActive ? 'navlink-active' : ''}`}
              >
                Support
              </NavLink>
              {user?.role === 'admin' && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-lg bg-brand-soft px-2.5 py-1 text-xs font-bold text-brand transition hover:bg-brand hover:text-[var(--brand-on-primary)] ${isActive ? 'ring-1 ring-brand' : ''}`
                  }
                >
                  <Shield size={13} />
                  Admin Studio
                </NavLink>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search accessories"
              className="hidden h-10 items-center gap-2.5 rounded-xl border border-hairline bg-subtle/70 px-3 text-xs font-medium text-[var(--text-muted)] transition hover:border-brand hover:text-ink lg:flex"
            >
              <Search size={15} />
              <span>Search gear…</span>
              <kbd className="rounded border border-hairline bg-surface px-1.5 py-0.5 text-[10px] font-semibold">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              className="grid h-10 w-10 place-items-center rounded-xl border border-hairline text-ink transition hover:border-brand hover:text-brand lg:hidden"
            >
              <Search size={18} />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="hidden h-10 w-10 place-items-center rounded-xl border border-hairline text-ink transition hover:border-brand hover:text-brand min-[360px]:grid"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlist.length} items)`}
              className="relative hidden h-10 w-10 place-items-center rounded-xl border border-hairline text-ink transition hover:border-brand hover:text-brand sm:grid"
            >
              <Heart size={18} />
              {wishlist.length > 0 && (
                <span className="tabular-nums absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] font-bold text-canvas">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative grid h-10 w-10 place-items-center rounded-xl border border-hairline text-ink transition hover:border-brand hover:text-brand"
            >
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <span className="tabular-nums absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-[var(--brand-on-primary)]">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative hidden sm:block" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((o) => !o)}
                  aria-expanded={accountOpen}
                  className="flex h-10 items-center gap-2 rounded-xl border border-hairline bg-surface px-3 text-sm font-semibold text-ink transition hover:border-brand"
                >
                  <span className="grid h-6 w-6 place-items-center rounded-lg bg-brand text-xs font-bold text-[var(--brand-on-primary)]">
                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                  <span className="max-w-[100px] truncate">{user.name?.split(' ')[0]}</span>
                  <ChevronDown size={14} />
                </button>

                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.15 }}
                      className="surface-card absolute right-0 top-full mt-2 w-60 p-2 shadow-elevated"
                    >
                      <div className="border-b border-hairline px-3 py-2">
                        <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                        <p className="truncate text-xs text-[var(--text-muted)]">{user.email}</p>
                      </div>
                      <div className="mt-1 space-y-0.5">
                        <Link
                          to="/account"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-subtle"
                        >
                          <UserRound size={15} /> Customer Dashboard
                        </Link>
                        <Link
                          to="/orders"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-subtle"
                        >
                          <Package size={15} /> Orders & Tracking
                        </Link>
                        <Link
                          to="/wishlist"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-subtle"
                        >
                          <Heart size={15} /> Wishlist ({wishlist.length})
                        </Link>
                        {user.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-brand hover:bg-brand-soft"
                          >
                            <Shield size={15} /> Admin Studio
                          </Link>
                        )}
                      </div>
                      <div className="mt-1 border-t border-hairline pt-1">
                        <button
                          type="button"
                          onClick={signOut}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                        >
                          <LogOut size={15} /> Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="btn-primary hidden h-10 min-h-0 px-4 sm:inline-flex">
                Sign in
              </Link>
            )}

            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-xl border border-hairline text-ink lg:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-hairline bg-surface lg:hidden"
            >
              <div className="container-shell flex flex-col gap-2 py-4">
                <Link
                  to="/products"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm font-semibold text-ink hover:bg-subtle"
                >
                  All Products
                </Link>
                <Link
                  to="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm font-semibold text-ink hover:bg-subtle"
                >
                  Saved Wishlist ({wishlist.length})
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    toggleTheme();
                    setMobileOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-xl px-3 py-3 text-left text-sm font-semibold text-ink hover:bg-subtle min-[360px]:hidden"
                >
                  {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                  Switch to {theme === 'dark' ? 'light' : 'dark'} theme
                </button>
                <div className="flex flex-wrap gap-1.5 px-3 py-1">
                  {categories.map((cat) => (
                    <Link
                      key={cat}
                      to={`/products?category=${encodeURIComponent(cat)}`}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg bg-subtle px-3 py-1.5 text-xs font-semibold text-ink"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
                <Link
                  to="/about"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm font-semibold text-ink hover:bg-subtle"
                >
                  About ElectroHub
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm font-semibold text-ink hover:bg-subtle"
                >
                  Customer Support
                </Link>
                {user ? (
                  <>
                    <Link
                      to="/account"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-3 text-sm font-semibold text-ink hover:bg-subtle"
                    >
                      Customer Dashboard
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-3 text-sm font-semibold text-ink hover:bg-subtle"
                    >
                      My Orders
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-xl bg-brand-soft px-3 py-3 text-sm font-bold text-brand"
                      >
                        Admin Studio
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={signOut}
                      className="rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary mt-2 w-full"
                  >
                    Sign in / Create account
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <SearchCommandModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
