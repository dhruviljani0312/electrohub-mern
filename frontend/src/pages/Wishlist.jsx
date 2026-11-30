import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import api from '../api';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import Breadcrumb from '../components/ui/Breadcrumb';
import { ProductCardSkeleton } from '../components/ui/Skeleton';

export default function Wishlist() {
  const { wishlist } = useStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/products')
      .then((r) => setProducts(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const savedProducts = useMemo(
    () => products.filter((p) => wishlist.includes(String(p._id))),
    [products, wishlist]
  );

  return (
    <main id="main-content" className="container-shell min-h-[70vh] py-10">
      <Breadcrumb items={[{ label: 'Wishlist' }]} />
      <p className="eyebrow">Saved Hardware</p>
      <h1 className="section-title">Your wishlist ({savedProducts.length})</h1>

      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : savedProducts.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {savedProducts.map((p, i) => (
            <ProductCard key={p._id} product={p} index={i} />
          ))}
        </div>
      ) : (
        <div className="surface-card mt-8 py-20 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand">
            <Heart size={24} />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-ink">No saved items yet</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Tap the heart icon on any accessory to bookmark it for your setup.
          </p>
          <Link to="/products" className="btn-primary mt-6">
            Explore catalog <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </main>
  );
}
