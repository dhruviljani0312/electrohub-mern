import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api';

const StoreContext = createContext(null);

const readJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => readJSON('electrohub_user', null));
  const [cart, setCart] = useState(() => readJSON('electrohub_cart', []));
  const [guestWishlist, setGuestWishlist] = useState(() => readJSON('electrohub_wishlist', []));
  const [theme, setTheme] = useState(() => localStorage.getItem('electrohub_theme') || 'light');
  const [toasts, setToasts] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('electrohub_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('electrohub_wishlist', JSON.stringify(guestWishlist));
  }, [guestWishlist]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('electrohub_theme', theme);
  }, [theme]);

  useEffect(() => {
    const token = localStorage.getItem('electrohub_token');
    if (token && user) {
      api.get('/auth/me')
        .then((res) => {
          localStorage.setItem('electrohub_user', JSON.stringify(res.data.user));
          setUser(res.data.user);
        })
        .catch(() => {
          localStorage.removeItem('electrohub_token');
          localStorage.removeItem('electrohub_user');
          setUser(null);
        });
    }
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const next = { id, tone: 'info', duration: 3600, ...toast };
    setToasts((prev) => [...prev.slice(-3), next]);
    if (next.duration > 0) {
      setTimeout(() => dismissToast(id), next.duration);
    }
    return id;
  }, [dismissToast]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const updateUser = useCallback((nextUser) => {
    localStorage.setItem('electrohub_user', JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const login = useCallback((data) => {
    localStorage.setItem('electrohub_token', data.token);
    localStorage.setItem('electrohub_user', JSON.stringify(data.user));
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('electrohub_token');
    localStorage.removeItem('electrohub_user');
    setUser(null);
    pushToast({ title: 'Signed out', description: 'You have been safely signed out.' });
  }, [pushToast]);

  const addToCart = useCallback((product, qty = 1) => {
    if (!product || product.stock < 1) return;
    const addQty = Math.max(1, Number(qty) || 1);
    setCart((old) => {
      const found = old.find((item) => item._id === product._id);
      if (found) {
        return old.map((item) =>
          item._id === product._id
            ? { ...item, stock: product.stock, quantity: Math.min(item.quantity + addQty, product.stock) }
            : item
        );
      }
      return [...old, { ...product, quantity: Math.min(addQty, product.stock) }];
    });
    pushToast({
      tone: 'success',
      title: 'Added to bag',
      description: `${product.name} (${addQty}) is ready in your cart.`,
      actionLabel: 'View bag',
      actionTo: '/cart'
    });
  }, [pushToast]);

  const updateQty = useCallback((id, quantity) => {
    setCart((old) =>
      old.map((item) =>
        item._id === id
          ? { ...item, quantity: Math.max(1, Math.min(Number(quantity) || 1, item.stock || 99)) }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback((id) => {
    setCart((old) => old.filter((item) => item._id !== id));
    pushToast({ title: 'Removed item', description: 'Updated your shopping bag.' });
  }, [pushToast]);

  const clearCart = useCallback(() => setCart([]), []);

  const wishlist = useMemo(
    () => (user ? user.wishlist || [] : guestWishlist),
    [user, guestWishlist]
  );

  const isWishlisted = useCallback(
    (productId) => wishlist.includes(String(productId)),
    [wishlist]
  );

  const toggleWishlist = useCallback(async (product) => {
    const id = String(product._id || product);
    if (user) {
      try {
        const { data } = await api.post(`/auth/wishlist/${id}`);
        updateUser(data.user);
        pushToast({
          tone: 'success',
          title: data.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist',
          description: product.name || 'Wishlist updated.'
        });
      } catch {
        pushToast({ tone: 'error', title: 'Could not update wishlist' });
      }
      return;
    }
    setGuestWishlist((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      pushToast({
        tone: 'success',
        title: exists ? 'Removed from wishlist' : 'Saved to wishlist',
        description: product.name || 'Saved on this device.'
      });
      return next;
    });
  }, [user, updateUser, pushToast]);

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);
  const cartTotal = useMemo(() => cart.reduce((s, i) => s + i.price * i.quantity, 0), [cart]);

  const value = useMemo(() => ({
    user,
    login,
    logout,
    updateUser,
    cart,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
    cartCount,
    cartTotal,
    wishlist,
    isWishlisted,
    toggleWishlist,
    theme,
    toggleTheme,
    toasts,
    pushToast,
    dismissToast,
    searchOpen,
    setSearchOpen
  }), [
    user, login, logout, updateUser,
    cart, addToCart, updateQty, removeFromCart, clearCart, cartCount, cartTotal,
    wishlist, isWishlisted, toggleWishlist,
    theme, toggleTheme, toasts, pushToast, dismissToast, searchOpen
  ]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
