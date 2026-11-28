import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { LoadingScreen } from '@/components/LoadingScreen';

interface AdminGuardProps {
  children: React.ReactNode;
}

/**
 * Route-level RBAC authentication guard for /admin.
 * Blocks unauthenticated users (redirecting to /login) and non-admin roles
 * (redirecting to /unauthorized) before the lazy Admin bundle is loaded.
 */
export const AdminGuard: React.FC<AdminGuardProps> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return (
      <Navigate
        to="/login?denied=admin"
        state={{ from: location.pathname, reason: 'auth_required' }}
        replace
      />
    );
  }

  if (user.role !== 'admin') {
    return (
      <Navigate
        to="/unauthorized"
        state={{ from: location.pathname, role: user.role }}
        replace
      />
    );
  }

  return <>{children}</>;
};
