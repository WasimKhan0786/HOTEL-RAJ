import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BrandLogo } from '@/components/BrandLogo';

export const LoginPage: React.FC = () => {
  const { user, isAdmin, login, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const deniedAdmin = searchParams.get('denied') === 'admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Personnel Sign-In | Hotel Raj';
  }, []);

  useEffect(() => {
    if (isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const signedIn = await login(email.trim(), password);
      if (signedIn.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/unauthorized', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col justify-center items-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-white border border-navy-100 p-7 sm:p-9 shadow-elevated">
        <div className="flex justify-center mb-6">
          <BrandLogo size="md" />
        </div>

        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-50 text-navy-700 text-xs font-semibold mb-2">
            <Lock className="w-3.5 h-3.5 text-brass-600" />
            <span>Authorized Personnel Sign-In</span>
          </div>
          <h1 className="font-editorial text-2xl font-semibold text-navy-900">
            Hotel Raj Access Control
          </h1>
        </div>

        {deniedAdmin && !user && (
          <div
            role="alert"
            className="mb-5 rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-amber-950"
          >
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              Protected route: administrator sign-in is required to access the Admin Panel.
            </span>
          </div>
        )}

        {user && !isAdmin ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950">
              <p className="font-semibold">Signed in as {user.name}</p>
              <p className="text-xs mt-1">
                Account role: <strong className="uppercase">{user.role}</strong>. Administrative privileges are required for the Admin Panel.
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                to="/"
                className="flex-1 py-3 rounded-xl border border-navy-200 text-center text-sm font-semibold text-navy-800 hover:bg-stone-50"
              >
                Return Home
              </Link>
              <button
                type="button"
                onClick={logout}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-navy-900 text-white text-sm font-semibold"
              >
                <LogOut className="w-4 h-4 text-brass-300" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-800"
              >
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="block text-xs uppercase font-semibold text-navy-600 mb-1"
              >
                Account Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@hotelraj.in"
                className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-navy-200 text-sm focus:outline-none focus:border-brass-500"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs uppercase font-semibold text-navy-600 mb-1"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-4 pr-11 py-3 rounded-xl bg-stone-50 border border-navy-200 text-sm focus:outline-none focus:border-brass-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-navy-500 hover:text-navy-800"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm transition-colors disabled:opacity-60"
            >
              {submitting ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-stone-200">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 w-full py-2 text-xs font-semibold text-brass-700 hover:text-navy-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Hotel Raj Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
