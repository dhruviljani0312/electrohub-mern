import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const wishlisted = isWishlisted(product._id);
  const hasDiscount = product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAdd = () => {
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.35, delay: (index % 4) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="product-card surface-card group flex flex-col overflow-hidden p-3 transition-shadow duration-200 hover:shadow-soft"
    >
      <div className="relative overflow-hidden rounded-xl bg-subtle">
        <Link to={`/products/${product._id}`} className="block aspect-[4/3] overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {product.badge && (
            <span className="rounded-md bg-slate-900/85 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
              {product.badge}
            </span>
          )}
          {hasDiscount && (
            <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white">
              -{discountPct}%
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-lg border transition ${
            wishlisted
              ? 'border-red-200 bg-white text-red-500 shadow-xs'
              : 'border-white/40 bg-white/85 text-slate-700 backdrop-blur-xs hover:bg-white hover:text-red-500'
          }`}
        >
          <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between px-1 pb-1 pt-3.5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-semibold uppercase tracking-wider">
              {product.brand || product.category}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-ink">
              <Star size={12} className="fill-amber-400 text-amber-400" />
              <span className="tabular-nums">{(product.rating || 4.7).toFixed(1)}</span>
              {product.reviewCount > 0 && (
                <span className="text-[var(--text-muted)]">({product.reviewCount})</span>
              )}
            </span>
          </div>

          <Link
            to={`/products/${product._id}`}
            className="mt-1.5 line-clamp-1 block font-display text-base font-bold text-ink transition hover:text-brand"
          >
            {product.name}
          </Link>

          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {product.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-hairline pt-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="tabular-nums font-display text-lg font-bold text-ink">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {hasDiscount && (
                <span className="tabular-nums text-xs text-[var(--text-muted)] line-through">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <p className={`text-[11px] font-semibold ${
              product.stock < 1
                ? 'text-red-500'
                : product.stock <= 10
                  ? 'text-amber-600'
                  : 'text-emerald-600'
            }`}>
              {product.stock < 1
                ? 'Out of stock'
                : product.stock <= 10
                  ? `Only ${product.stock} left`
                  : 'In stock'}
            </p>
          </div>

          <button
            type="button"
            disabled={product.stock < 1}
            onClick={handleAdd}
            aria-label={`Add ${product.name} to bag`}
            className={`inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 ${
              justAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-brand text-white hover:bg-brand-hover'
            }`}
          >
            {justAdded ? <Check size={15} /> : <ShoppingBag size={15} />}
            <span>{justAdded ? 'Added' : 'Add'}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
