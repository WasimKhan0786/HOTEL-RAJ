import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, ShieldX } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BrandLogo } from '@/components/BrandLogo';

export const UnauthorizedPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = '403 Access Restricted | Hotel Raj';
  }, []);

  const handleSwitchAccount = async () => {
    await logout();
    navigate('/login?denied=admin', { replace: true });
  };

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-white border border-navy-100 p-8 text-center shadow-elevated">
        <div className="flex justify-center mb-6">
          <BrandLogo size="sm" />
        </div>

        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center mb-4">
          <ShieldX className="w-7 h-7" />
        </div>

        <span className="text-xs uppercase tracking-[0.2em] font-semibold text-rose-700">
          HTTP 403 • Access Blocked
        </span>
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 mt-1">
          Administrative Privileges Required
        </h1>
        <p className="mt-3 text-sm text-navy-600 leading-relaxed">
          {user
            ? `Your account (${user.email}) holds the "${user.role}" role and does not have permission to access the Hotel Raj Admin Panel.`
            : 'You do not have permission to view the Hotel Raj Admin Panel.'}
        </p>

        <div className="mt-7 flex flex-col sm:flex-row gap-3">
          <Link
            to="/"
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4 text-brass-300" />
            <span>Back to Home</span>
          </Link>
          {user && (
            <button
              type="button"
              onClick={handleSwitchAccount}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-navy-200 bg-stone-50 hover:bg-stone-100 text-navy-900 text-sm font-semibold"
            >
              <LogOut className="w-4 h-4 text-brass-600" />
              <span>Switch Account</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
