import './bootstrap';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AcceptInvitePage } from './pages/AcceptInvitePage';
import { ForgotPasswordPage, LoginPage, RegisterPage } from './pages/AuthPages';
import { BillingPage } from './pages/BillingPage';
import { DashboardPage } from './pages/DashboardPage';
import { PricingPage } from './pages/PricingPage';
import { TeamsPage } from './pages/TeamsPage';
import { UsagePage } from './pages/UsagePage';

function ProtectedRoute() {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <div className="grid min-h-screen place-items-center bg-cloud text-steel">Loading...</div>;
    }

    return user ? <AppShell /> : <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
}

function GuestRoute({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="grid min-h-screen place-items-center bg-cloud text-steel">Loading...</div>;
    }

    return user ? <Navigate to="/" replace /> : children;
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
                    <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
                    <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
                    <Route element={<ProtectedRoute />}>
                        <Route index element={<DashboardPage />} />
                        <Route path="pricing" element={<PricingPage />} />
                        <Route path="billing" element={<BillingPage />} />
                        <Route path="usage" element={<UsagePage />} />
                        <Route path="teams" element={<TeamsPage />} />
                        <Route path="accept-invite/:token" element={<AcceptInvitePage />} />
                    </Route>
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
