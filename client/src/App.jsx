
import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CitizenPortalPage from "./pages/CitizenPortalPage";
import ApplicationWizardPage from "./pages/ApplicationWizardPage";
import OfficerDashboardPage from "./pages/OfficerDashboardPage";
import OfficerReviewDetailPage from "./pages/OfficerReviewDetailPage";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Citizen Routes */}
            <Route
                path="/citizen"
                element={
                    <ProtectedRoute allowedRoles={["CITIZEN"]}>
                        <CitizenPortalPage />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/citizen/apply"
                element={
                    <ProtectedRoute allowedRoles={["CITIZEN"]}>
                        <ApplicationWizardPage />
                    </ProtectedRoute>
                }
            />

            {/* Officer Routes */}
            <Route
                path="/officer"
                element={
                    <ProtectedRoute allowedRoles={["OFFICER"]}>
                        <OfficerDashboardPage />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/officer/applications/:id"
                element={
                    <ProtectedRoute allowedRoles={["OFFICER"]}>
                        <OfficerReviewDetailPage />
                    </ProtectedRoute>
                }
            />

            {/* Default Routes */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default App;
