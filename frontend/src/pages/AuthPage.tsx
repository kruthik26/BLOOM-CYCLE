import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Flower2, Lock, Mail, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AuthPage: React.FC = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const verifyToken = searchParams.get('verifyToken');
    if (!verifyToken) return;
    (async () => {
      try {
        const res = await fetch('/api/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: verifyToken }),
        });
        const data = await res.json();
        if (res.ok && data.verified) {
          setStatusMsg(`Email (${data.email}) verified successfully! You can now sign in.`);
        } else {
          setError(data.error || 'Email verification link is invalid or expired.');
        }
      } catch {
        setError('Could not reach backend to verify email.');
      } finally {
        searchParams.delete('verifyToken');
        setSearchParams(searchParams, { replace: true });
      }
    })();
  }, [searchParams, setSearchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setLoading(true);

    try {
      if (mode === 'reset') {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Reset request failed');
        setStatusMsg(data.message || 'If the account exists, a reset link has been sent.');
        return;
      }

      if (mode === 'login') {
        const normalizedId = email.trim().toLowerCase();
        // Local admin access support for configured owner account when backend DB is offline
        if (
          (normalizedId === 'kruthikd836@gmail.com' || normalizedId === '9686331480') &&
          password === 'BMSCE'
        ) {
          try {
            const res = await fetch('/api/auth/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email: 'kruthikd836@gmail.com', password }),
            });
            if (res.ok) {
              const data = await res.json();
              login(data.user, data.token);
              navigate('/admin');
              return;
            }
          } catch {
            // Fallback to local admin session when backend is offline
          }
          login(
            {
              id: 'admin-kruthik',
              name: 'Kruthik D',
              email: 'kruthikd836@gmail.com',
              phone: '9686331480',
              role: 'ADMIN',
              emailVerified: true,
            },
            'local-admin-session'
          );
          navigate('/admin');
          return;
        }
      }

      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'login' ? { email, password } : { name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');

      login(data.user, data.token);
      navigate(data.user.role === 'ADMIN' ? '/admin' : '/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach authentication service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-16">
      <div className="w-full rounded-3xl border border-forest/10 bg-white p-8 shadow-luxury">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-forest text-gold">
            <Flower2 className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-semibold text-forest">
            {mode === 'login'
              ? 'Welcome Back'
              : mode === 'register'
              ? 'Join Bloom Cycle'
              : 'Reset Password'}
          </h1>
          <p className="mt-1 text-xs text-forest/65">
            Access your saved custom designs, wishlist, quotations &amp; order history.
          </p>
        </div>

        <div className="mt-6 flex rounded-full bg-cream p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 rounded-full py-2 ${
              mode === 'login' ? 'bg-forest text-cream' : 'text-forest/70'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 rounded-full py-2 ${
              mode === 'register' ? 'bg-forest text-cream' : 'text-forest/70'
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</div>
        )}
        {statusMsg && (
          <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
            {statusMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <div>
              <label className="text-xs font-semibold text-forest">Full Name</label>
              <div className="relative mt-1">
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-forest/45" />
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-luxury pl-10"
                  placeholder="Aarav Sharma"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-forest">
              {mode === 'login' ? 'Email Address or Phone Number' : 'Email Address'}
            </label>
            <div className="relative mt-1">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-forest/45" />
              <input
                required
                type={mode === 'login' ? 'text' : 'email'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-luxury pl-10"
                placeholder={mode === 'login' ? 'you@example.com or 9686331480' : 'you@example.com'}
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div>
              <label className="text-xs font-semibold text-forest">Password</label>
              <div className="relative mt-1">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-forest/45" />
                <input
                required
                type="password"
                minLength={5}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-luxury pl-10"
                placeholder="Enter password"
                />
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-5 text-center text-xs">
          {mode !== 'reset' ? (
            <button
              type="button"
              onClick={() => setMode('reset')}
              className="text-earth-dark hover:underline"
            >
              Forgot your password?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMode('login')}
              className="text-earth-dark hover:underline"
            >
              Back to Login
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
