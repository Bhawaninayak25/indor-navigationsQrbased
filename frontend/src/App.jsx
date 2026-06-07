import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';

// Public pages
import HomePage from './pages/public/HomePage.jsx';
import ScanPage from './pages/public/ScanPage.jsx';
import NavigationPage from './pages/public/NavigationPage.jsx';

// Admin pages
import LoginPage from './pages/admin/LoginPage.jsx';
import DashboardPage from './pages/admin/DashboardPage.jsx';
import BuildingsPage from './pages/admin/BuildingsPage.jsx';
import FloorsPage from './pages/admin/FloorsPage.jsx';
import LocationsPage from './pages/admin/LocationsPage.jsx';
import QRGeneratorPage from './pages/admin/QRGeneratorPage.jsx';
import AnalyticsPage from './pages/admin/AnalyticsPage.jsx';

// Layout
import AdminLayout from './components/layout/AdminLayout.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              className: 'dark:bg-gray-800 dark:text-white',
              duration: 3000,
            }}
          />
          <Routes>
            {/* Public */}
            <Route path="/" element={<HomePage />} />
            <Route path="/scan" element={<ScanPage />} />
            <Route path="/navigate" element={<NavigationPage />} />

            {/* Admin auth */}
            <Route path="/admin/login" element={<LoginPage />} />

            {/* Admin protected */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard"  element={<DashboardPage />} />
              <Route path="buildings"  element={<BuildingsPage />} />
              <Route path="floors"     element={<FloorsPage />} />
              <Route path="locations"  element={<LocationsPage />} />
              <Route path="qr"         element={<QRGeneratorPage />} />
              <Route path="analytics"  element={<AnalyticsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
