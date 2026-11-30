import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, ArrowRight, X, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../../api';
import ProductImage from '../ProductImage';

const quickCategories = ['Audio', 'Chargers', 'Cables', 'Computer', 'Power', 'Wearables'];

export default function SearchCommandModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setError('');
      api.get('/products', { params: query.trim() ? { search: query.trim() } : { featured: true } })
        .then((res) => {
          if (active) setResults(res.data.slice(0, 6));
        })
        .catch((err) => {
          if (active) {
            setResults([]);
            setError(errorMessage(err));
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, open]);

  const go = (url) => {
    onClose();
    navigate(url);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search ElectroHub catalog"
          className="fixed inset-0 z-[75] flex items-start justify-center px-4 pt-16 sm:pt-24"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="surface-card relative z-10 w-full max-w-2xl overflow-hidden shadow-elevated"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                go(`/products${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`);
              }}
              className="flex items-center gap-3 border-b border-hairline px-4 py-3.5"
            >
              <Search size={18} className="shrink-0 text-[var(--text-muted)]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search headphones, GaN chargers, keyboards, brands…"
                aria-label="Search products"
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-[var(--text-muted)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="rounded-md p-1 text-[var(--text-muted)] hover:bg-subtle hover:text-ink"
                >
                  <X size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-hairline px-2 py-0.5 text-[11px] font-semibold text-[var(--text-muted)]"
              >
                ESC
              </button>
            </form>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              <div className="mb-4 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Categories
                </span>
                {quickCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => go(`/products?category=${encodeURIComponent(cat)}`)}
                    className="rounded-lg bg-subtle px-2.5 py-1 text-xs font-semibold text-ink transition hover:bg-brand hover:text-[var(--brand-on-primary)]"
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <Sparkles size={12} className="text-brand" />
                {query.trim() ? 'Matching Products' : 'Suggested Gear'}
              </p>

              {loading ? (
                <div className="space-y-2 py-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="skeleton-shimmer h-14 rounded-xl" />
                  ))}
                </div>
              ) : error ? (
                <p role="alert" className="py-6 text-center text-sm text-red-600">
                  Search suggestions could not be loaded: {error}
                </p>
              ) : results.length ? (
                <div className="space-y-1.5">
                  {results.map((item) => (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => go(`/products/${item._id}`)}
                      className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-subtle"
                    >
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        className="h-11 w-11 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {item.brand || 'ElectroHub'} · {item.category}
                        </p>
                      </div>
                      <span className="tabular-nums text-sm font-bold text-ink">
                        ₹{item.price.toLocaleString('en-IN')}
                      </span>
                      <ArrowRight size={15} className="text-[var(--text-muted)]" />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="py-6 text-center text-sm text-[var(--text-muted)]">
                  No accessories matched "{query}". Try another term or browse all products.
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
