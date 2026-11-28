import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { AdminGuard } from '@/components/AdminGuard';
import { LoadingScreen } from '@/components/LoadingScreen';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { UnauthorizedPage } from '@/pages/UnauthorizedPage';

// Separate the admin bundle from the public client side via lazy loading
const AdminPage = lazy(() => import('@/pages/AdminPage'));

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/rooms" element={<HomePage initialSection="rooms" />} />
            <Route path="/amenities" element={<HomePage initialSection="amenities" />} />
            <Route path="/gallery" element={<HomePage initialSection="gallery" />} />
            <Route path="/reviews" element={<HomePage initialSection="reviews" />} />
            <Route path="/location" element={<HomePage initialSection="location" />} />

            {/* Dedicated authentication & authorization routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* Protected Admin Route */}
            <Route
              path="/admin"
              element={
                <AdminGuard>
                  <AdminPage />
                </AdminGuard>
              }
            />
            <Route
              path="/admin/*"
              element={
                <AdminGuard>
                  <AdminPage />
                </AdminGuard>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
