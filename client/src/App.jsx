import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import LandingPage from './pages/LandingPage';
import CitizenDashboard from './pages/CitizenDashboard';
import OfficialDashboard from './pages/OfficialDashboard';
import WorkerDashboard from './pages/WorkerDashboard';
import NotificationSystem from './components/NotificationSystem';

const ProtectedRoute = ({ children, role }) => {
    const { user, loading } = useAuth();
    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (role && user.role !== role) return <Navigate to="/" />;
    return children;
};

const AppContent = () => {
    const { user } = useAuth();
    return (
        <>
            {user && <NotificationSystem userId={user.id} />}
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LandingPage initialModal="login" />} />
                <Route path="/register" element={<LandingPage initialModal="register" />} />
                
                <Route path="/citizen/dashboard" element={
                    <ProtectedRoute role="Citizen">
                        <CitizenDashboard />
                    </ProtectedRoute>
                } />
                
                <Route path="/official/dashboard" element={
                    <ProtectedRoute role="Official">
                        <OfficialDashboard />
                    </ProtectedRoute>
                } />
                
                <Route path="/worker/dashboard" element={
                    <ProtectedRoute role="Worker">
                        <WorkerDashboard />
                    </ProtectedRoute>
                } />
            </Routes>
        </>
    );
};

const App = () => {
    return (
        <ThemeProvider>
            <AuthProvider>
                <Router>
                    <AppContent />
                </Router>
            </AuthProvider>
        </ThemeProvider>
    );
};

export default App;
