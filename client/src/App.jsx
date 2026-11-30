// client/src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { MainLayout } from './layouts/MainLayout';
import { OfficerLayout } from './layouts/OfficerLayout';

import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { CitizenPortalPage } from './pages/CitizenPortalPage';
import { ApplicationWizardPage } from './pages/ApplicationWizardPage';
import { OfficerDashboardPage } from './pages/OfficerDashboardPage';
import { OfficerReviewDetailPage } from './pages/OfficerReviewDetailPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Citizen Routes wrapped in MainLayout */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/portal" replace />} />

            <Route
              path="/portal"
              element={
                <ProtectedRoute>
                  <CitizenPortalPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/apply"
              element={
                <ProtectedRoute>
                  <ApplicationWizardPage />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Officer Routes wrapped in OfficerLayout */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['OFFICER', 'ADMIN']}>
                <OfficerLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/officer" element={<OfficerDashboardPage />} />
            <Route path="/officer/review/:trackingId" element={<OfficerReviewDetailPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
