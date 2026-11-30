import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Auth Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Protected Route
import ProtectedRoute from './components/ProtectedRoute';

// Layouts
import OfficerLayout from './layouts/OfficerLayout';

// Officer Module Pages
import OfficerDashboard from './modules/officer/pages/OfficerDashboard';
import ApplicationList from './modules/officer/pages/ApplicationList';
import ApplicationDetails from './modules/officer/pages/ApplicationDetails';
import DocumentReview from './modules/officer/pages/DocumentReview';
import VerificationReport from './modules/officer/pages/VerificationReport';
import ApplicationHistory from './modules/officer/pages/ApplicationHistory';

export default function App() {
  const { loading, isAuthenticated, user } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
          <p className="mt-4 text-gray-500 text-sm">Loading CitizenAid AI…</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Officer Routes — Protected, OFFICER role only */}
      <Route element={<ProtectedRoute allowedRoles={['OFFICER']} />}>
        <Route path="/officer" element={<OfficerLayout />}>
          <Route index element={<OfficerDashboard />} />
          <Route path="applications" element={<ApplicationList />} />
          <Route path="applications/:id" element={<ApplicationDetails />} />
          <Route path="applications/:id/documents" element={<DocumentReview />} />
          <Route path="applications/:id/report" element={<VerificationReport />} />
          <Route path="history" element={<ApplicationHistory />} />
        </Route>
      </Route>

      {/* Unauthorized */}
      <Route
        path="/unauthorized"
        element={
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-red-600 mb-4">403</h1>
              <p className="text-gray-600 mb-6">You do not have permission to access this page.</p>
              <a href="/login" className="text-blue-600 hover:underline font-medium">
                Go to Login
              </a>
            </div>
          </div>
        }
      />

      {/* Root Redirect */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            user?.role === 'OFFICER' ? <Navigate to="/officer" replace /> :
            user?.role === 'ADMIN' ? <Navigate to="/admin" replace /> :
            <Navigate to="/citizen" replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Catch-all 404 */}
      <Route
        path="*"
        element={
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-400 mb-4">404</h1>
              <p className="text-gray-600 mb-6">Page not found.</p>
              <a href="/" className="text-blue-600 hover:underline font-medium">
                Go Home
              </a>
            </div>
          </div>
        }
      />
    </Routes>
  );
}
