import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ShoppingBag, CheckCircle2, Heart, Star, Truck, ShieldCheck,
  Minus, Plus, ArrowLeft
} from 'lucide-react';
import api, { errorMessage } from '../api';
import { useStore } from '../context/StoreContext';
import Breadcrumb from '../components/ui/Breadcrumb';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';
import { ProductDetailSkeleton } from '../components/ui/Skeleton';

export default function ProductDetail() {
  const { id } = useParams();
  const { user, addToCart, isWishlisted, toggleWishlist, pushToast } = useStore();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState('');
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setError('');
    setProduct(null);
    setQty(1);
    api.get(`/products/${id}`)
      .then((res) => {
        setProduct(res.data);
        const gallery = res.data.images?.length ? res.data.images : [res.data.image];
        setSelectedImage(gallery[0] || res.data.image);
        return api.get('/products', { params: { category: res.data.category } });
      })
      .then((rel) => {
        setRelated(rel.data.filter((item) => item._id !== id).slice(0, 4));
      })
      .catch((err) => setError(errorMessage(err)));
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) return;
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${id}/reviews`, reviewForm);
      setProduct(data);
      setReviewForm({ rating: 5, comment: '' });
      pushToast({ tone: 'success', title: 'Review published', description: 'Thanks for sharing your experience.' });
    } catch (err) {
      pushToast({ tone: 'error', title: 'Could not submit review', description: errorMessage(err) });
    } finally {
      setSubmittingReview(false);
    }
  };

  if (error) {
    return (
      <main id="main-content" className="container-shell py-24 text-center">
        <p className="font-display text-2xl font-bold text-ink">{error}</p>
        <Link className="btn-primary mt-6" to="/products">
          <ArrowLeft size={16} /> Back to shop
        </Link>
      </main>
    );
  }

  if (!product) return <ProductDetailSkeleton />;

  const gallery = product.images?.length ? product.images : [product.image];
  const wishlisted = isWishlisted(product._id);
  const hasDiscount = product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <main id="main-content" className="container-shell py-10">
      <Breadcrumb
        items={[
          { label: 'Shop', to: '/products' },
          { label: product.category, to: `/products?category=${encodeURIComponent(product.category)}` },
          { label: product.name }
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Gallery */}
        <div className="space-y-3.5">
          <div className="surface-card overflow-hidden p-2">
            <ProductImage
              src={selectedImage || product.image}
              alt={product.name}
              className="aspect-[4/3] w-full rounded-xl bg-subtle object-cover"
            />
          </div>
          {gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === imgUrl ? 'border-brand' : 'border-hairline opacity-75 hover:opacity-100'
                  }`}
                >
                  <ProductImage src={imgUrl} alt={`${product.name} view ${idx + 1}`} className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Summary & Actions */}
        <div className="self-start">
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow">{product.brand || 'ElectroHub'} · {product.category}</span>
            {product.badge && !['Bestseller', 'Trending'].includes(product.badge) && (
              <span className="rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-bold text-brand">
                {product.badge}
              </span>
            )}
          </div>

          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {product.name}
          </h1>

          {product.reviewCount > 0 ? (
            <div className="mt-3 flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1 font-semibold text-ink">
                <Star size={15} className="fill-amber-400 text-amber-400" />
                <span className="tabular-nums">{product.rating.toFixed(1)}</span>
              </span>
              <span className="text-[var(--text-muted)]">
                {product.reviewCount} {product.reviewCount === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[var(--text-muted)]">No ratings yet</p>
          )}

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="tabular-nums font-display text-3xl font-bold text-ink">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {hasDiscount && (
              <>
                <span className="tabular-nums text-base text-[var(--text-muted)] line-through">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
                  Save {discountPct}%
                </span>
              </>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {product.description}
          </p>

          <p className={`mt-5 flex items-center gap-2 text-sm font-semibold ${
            product.stock > 0 ? 'text-emerald-600' : 'text-red-500'
          }`}>
            <CheckCircle2 size={17} />
            {product.stock > 0 ? `${product.stock} units in stock` : 'Currently out of stock'}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex h-11 items-center rounded-xl border border-hairline bg-surface">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="grid h-full w-10 place-items-center text-ink hover:bg-subtle"
              >
                <Minus size={15} />
              </button>
              <span className="tabular-nums w-10 text-center text-sm font-bold text-ink">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                className="grid h-full w-10 place-items-center text-ink hover:bg-subtle"
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock < 1}
              onClick={() => addToCart(product, qty)}
              className="btn-primary flex-1 sm:flex-none sm:px-8"
            >
              <ShoppingBag size={17} /> Add to bag
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`btn-secondary px-4 ${wishlisted ? 'border-red-300 text-red-500' : ''}`}
            >
              <Heart size={17} fill={wishlisted ? 'currentColor' : 'none'} />
              <span>{wishlisted ? 'Saved' : 'Save'}</span>
            </button>
          </div>

          {/* Delivery & Warranty */}
          <div className="surface-card mt-7 grid gap-4 p-4 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Truck size={18} className="mt-0.5 shrink-0 text-brand" />
              <div>
                <p className="text-xs font-bold text-ink">Free Standard Shipping</p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">3–5 business days, or 1–2 days Express (₹99)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-500" />
              <div>
                <p className="text-xs font-bold text-ink">Cash on Delivery</p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">Available payment method at checkout</p>
              </div>
            </div>
          </div>

          {/* Technical Specs */}
          {product.specs?.length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-lg font-bold text-ink">Technical Specifications</h2>
              <dl className="surface-card mt-3 divide-y divide-hairline overflow-hidden">
                {product.specs.map((s) => (
                  <div key={s.label} className="flex justify-between gap-4 px-4 py-3 text-sm">
                    <dt className="font-medium text-[var(--text-muted)]">{s.label}</dt>
                    <dd className="text-right font-semibold text-ink">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-16 border-t border-hairline pt-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">
              Customer Reviews ({product.reviews?.length || 0})
            </h2>
            {product.reviews?.length ? (
              <div className="mt-5 space-y-4">
                {product.reviews.map((rev) => (
                  <article key={rev._id} className="surface-card p-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-ink">{rev.name}</p>
                      <span className="inline-flex items-center gap-1 rounded-md bg-subtle px-2 py-0.5 text-xs font-bold text-ink">
                        <Star size={12} className="fill-amber-400 text-amber-400" /> {rev.rating}.0
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">{rev.comment}</p>
                    <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-[var(--text-muted)]">
                No written reviews yet. Sign in to share your feedback on this product.
              </p>
            )}
          </div>

          <div className="surface-card h-fit p-6">
            <h3 className="font-display text-lg font-bold text-ink">Write a review</h3>
            {user ? (
              <form onSubmit={submitReview} className="mt-4 space-y-4">
                <label className="form-label">
                  Rating
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                    className="form-control mt-1.5"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n} Stars</option>
                    ))}
                  </select>
                </label>
                <label className="form-label">
                  Your review
                  <textarea
                    rows={3}
                    required
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    placeholder="Share build quality, charging speed, or desk fit…"
                    className="form-control mt-1.5 min-h-[96px]"
                  />
                </label>
                <button type="submit" disabled={submittingReview} className="btn-primary w-full">
                  {submittingReview ? 'Publishing…' : 'Publish review'}
                </button>
              </form>
            ) : (
              <div className="mt-3">
                <p className="text-sm text-[var(--text-secondary)]">
                  Sign in to write a rating and review.
                </p>
                <Link to={`/login?next=/products/${product._id}`} className="btn-secondary mt-4 w-full">
                  Sign in to review
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-hairline pt-12">
          <h2 className="font-display text-2xl font-bold text-ink">Related in {product.category}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item, idx) => (
              <ProductCard key={item._id} product={item} index={idx} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
