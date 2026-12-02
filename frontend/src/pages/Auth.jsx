import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Zap } from 'lucide-react';
import api, { errorMessage } from '../api';
import { useStore } from '../context/StoreContext';

export default function Auth({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const { user, login, pushToast } = useStore();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nextUrl = params.get('next') || '/';

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) navigate(nextUrl, { replace: true });
  }, [user, navigate, nextUrl]);

  useEffect(() => {
    const oauthError = params.get('oauth_error');
    if (oauthError) setError(oauthError);
  }, [params]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (isRegister && !form.name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!form.email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      const { data } = await api.post(`/auth/${isRegister ? 'register' : 'login'}`, form);
      login(data);
      pushToast({
        tone: 'success',
        title: isRegister ? 'Account created' : 'Welcome back',
        description: `Signed in as ${data.user.name}`
      });
      navigate(nextUrl, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleLink = `${isRegister ? '/login' : '/register'}${params.get('next') ? `?next=${encodeURIComponent(nextUrl)}` : ''}`;

  return (
    <main id="main-content" className="grid min-h-[78vh] place-items-center px-4 py-12">
      <div className="surface-card w-full max-w-md p-6 shadow-soft sm:p-8">
        <div className="mb-6 flex items-center gap-2 font-display text-lg font-bold text-ink">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand text-[var(--brand-on-primary)]">
            <Zap size={18} />
          </span>
          electro<span className="text-brand">hub.</span>
        </div>

        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          {isRegister ? 'Create your account' : 'Sign in to ElectroHub'}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          {isRegister
            ? 'Track shipments, save addresses, and sync your wishlist.'
            : 'Access your orders, saved addresses, and account dashboard.'}
        </p>

        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          {isRegister && (
            <label className="form-label">
              Full name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Rohan Sharma"
                className="form-control mt-1.5"
              />
            </label>
          )}

          <label className="form-label">
            Email address
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="form-control mt-1.5"
            />
          </label>

          <div>
            <label htmlFor="auth-password" className="form-label">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="auth-password"
                required
                minLength={6}
                type={showPass ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 6 characters"
                className="form-control pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[var(--text-muted)] hover:bg-subtle hover:text-ink"
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {!isRegister && (
            <div className="text-right">
              <Link to="/forgot-password" className="text-sm font-semibold text-brand hover:underline">
                Forgot password?
              </Link>
            </div>
          )}

          <button type="submit" disabled={busy} className="btn-primary w-full py-3">
            {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-hairline" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">or continue with</span>
          <span className="h-px flex-1 bg-hairline" />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            ['google', 'Google', 'G'],
            ['facebook', 'Facebook', 'f'],
            ['microsoft', 'Microsoft', 'M']
          ].map(([provider, label, mark]) => (
            <button
              key={provider}
              type="button"
              onClick={() => { window.location.assign(`${api.defaults.baseURL}/auth/${provider}`); }}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-hairline bg-white px-2 text-sm font-semibold text-slate-700 hover:border-brand hover:text-brand"
              aria-label={`Continue with ${label}`}
            >
              <span className="grid h-6 w-6 place-items-center rounded-full border border-slate-200 text-xs font-bold">{mark}</span>
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
          {isRegister ? 'Already have an account?' : 'New to ElectroHub?'}{' '}
          <Link to={toggleLink} className="font-semibold text-brand hover:underline">
            {isRegister ? 'Sign in' : 'Create account'}
          </Link>
        </p>
      </div>
    </main>
  );
}
