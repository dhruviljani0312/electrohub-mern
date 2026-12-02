import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToastViewport from './components/ui/ToastViewport';
import Home from './pages/Home';
import Products from './pages/Products';
import Auth from './pages/Auth';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import About from './pages/About';
import Contact from './pages/Contact';
import { DashboardSkeleton, ProductDetailSkeleton } from './components/ui/Skeleton';
import { useStore } from './context/StoreContext';

const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Orders = lazy(() => import('./pages/Orders'));
const Account = lazy(() => import('./pages/Account'));
const Admin = lazy(() => import('./pages/Admin'));
const PasswordRecovery = lazy(() => import('./pages/PasswordRecovery'));
const OAuthCallback = lazy(() => import('./pages/OAuthCallback'));

function Protected({ admin = false }) {
  const { user } = useStore();
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return <Outlet />;
}

function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route
            path="/products/:id"
            element={
              <Suspense fallback={<ProductDetailSkeleton />}>
                <ProductDetail />
              </Suspense>
            }
          />
          <Route path="/login" element={<Auth />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route
            path="/forgot-password"
            element={<Suspense fallback={<DashboardSkeleton />}><PasswordRecovery /></Suspense>}
          />
          <Route
            path="/reset-password/:token"
            element={<Suspense fallback={<DashboardSkeleton />}><PasswordRecovery mode="reset" /></Suspense>}
          />
          <Route
            path="/oauth/callback"
            element={<Suspense fallback={<DashboardSkeleton />}><OAuthCallback /></Suspense>}
          />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          <Route element={<Protected />}>
            <Route
              path="/checkout"
              element={
                <Suspense fallback={<DashboardSkeleton />}>
                  <Checkout />
                </Suspense>
              }
            />
            <Route
              path="/orders"
              element={
                <Suspense fallback={<DashboardSkeleton />}>
                  <Orders />
                </Suspense>
              }
            />
            <Route
              path="/account"
              element={
                <Suspense fallback={<DashboardSkeleton />}>
                  <Account />
                </Suspense>
              }
            />
          </Route>

          <Route element={<Protected admin />}>
            <Route
              path="/admin"
              element={
                <Suspense fallback={<DashboardSkeleton />}>
                  <Admin />
                </Suspense>
              }
            />
          </Route>

          <Route
            path="*"
            element={
              <main id="main-content" className="container-shell py-24 text-center">
                <h1 className="font-display text-3xl font-bold text-ink">Page not found</h1>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  The page you requested does not exist or moved.
                </p>
                <a className="btn-primary mt-6" href="/">
                  Return home
                </a>
              </main>
            }
          />
        </Routes>
      </div>
      <Footer />
      <ToastViewport />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </MotionConfig>
  );
}
