import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useStore } from '../context/StoreContext';

export default function OAuthCallback() {
  const navigate = useNavigate();
  const { login, pushToast } = useStore();
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const token = params.get('token');
    const provider = params.get('provider');
    if (!token) {
      setError('Social login did not return an authenticated session.');
      return;
    }
    localStorage.setItem('electrohub_token', token);
    api.get('/auth/me')
      .then(({ data }) => {
        login({ token, user: data.user });
        pushToast({
          tone: 'success',
          title: `Signed in with ${provider ? provider[0].toUpperCase() + provider.slice(1) : 'social login'}`
        });
        navigate('/', { replace: true });
      })
      .catch(() => {
        localStorage.removeItem('electrohub_token');
        setError('Social login completed, but the session could not be verified.');
      });
  }, [login, navigate, pushToast]);

  return (
    <main id="main-content" className="grid min-h-[78vh] place-items-center px-4 py-12">
      <div className="surface-card w-full max-w-md p-6 text-center">
        {error ? (
          <>
            <p role="alert" className="text-sm text-red-700">{error}</p>
            <button type="button" onClick={() => navigate('/login', { replace: true })} className="btn-primary mt-5">
              Return to login
            </button>
          </>
        ) : (
          <p className="text-sm text-[var(--text-secondary)]">Completing secure sign-in…</p>
        )}
      </div>
    </main>
  );
}
