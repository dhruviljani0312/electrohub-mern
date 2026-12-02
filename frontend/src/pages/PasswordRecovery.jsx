import { useState } from 'react';
import { Eye, EyeOff, Zap } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api';

export default function PasswordRecovery({ mode = 'forgot' }) {
  const { token } = useParams();
  const isReset = mode === 'reset';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!isReset && !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (isReset && (password.length < 6 || password !== confirm)) {
      setError(password.length < 6 ? 'Password must be at least 6 characters.' : 'Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post(
        isReset ? '/auth/reset-password' : '/auth/forgot-password',
        isReset ? { token, password } : { email }
      );
      setMessage(data.message);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main id="main-content" className="grid min-h-[78vh] place-items-center px-4 py-12">
      <div className="surface-card w-full max-w-md p-6 shadow-soft sm:p-8">
        <div className="mb-6 flex items-center gap-2 font-display text-lg font-bold text-ink">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand text-[var(--brand-on-primary)]">
            <Zap size={18} />
          </span>
          electro<span className="text-brand">hub.</span>
        </div>
        <h1 className="font-display text-2xl font-bold text-ink">
          {isReset ? 'Choose a new password' : 'Reset your password'}
        </h1>
        {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          {isReset ? (
            <>
              {['New password', 'Confirm password'].map((label, index) => (
                <label key={label} className="form-label">
                  {label}
                  <div className="relative mt-1.5">
                    <input
                      required
                      minLength={6}
                      type={show ? 'text' : 'password'}
                      value={index === 0 ? password : confirm}
                      onChange={(event) => index === 0 ? setPassword(event.target.value) : setConfirm(event.target.value)}
                      className="form-control pr-11"
                    />
                    {index === 0 && (
                      <button type="button" onClick={() => setShow((value) => !value)} aria-label="Toggle password visibility"
                        className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[var(--text-muted)]">
                        {show ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    )}
                  </div>
                </label>
              ))}
            </>
          ) : (
            <label className="form-label">
              Email address
              <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="form-control mt-1.5" />
            </label>
          )}
          <button type="submit" disabled={busy} className="btn-primary w-full py-3">
            {busy ? 'Please wait…' : isReset ? 'Reset password' : 'Send reset link'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm"><Link to="/login" className="font-semibold text-brand hover:underline">Back to sign in</Link></p>
      </div>
    </main>
  );
}
