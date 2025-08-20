// src/routes/AppRouter.js
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import EventListPage from '../pages/EventListPage';
import EventDetailPage from '../pages/EventDetailPage';
import CreateEventPage from '../pages/CreateEventPage';
import CertificatePage from '../pages/CertificatePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import RespondRSVPPage from '../pages/RespondRSVPPage';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, roles }) => {
    const { user, isAuthenticated } = useAuth();
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/" replace />; // Or a dedicated 'access-denied' page
    }
    return children;
};

const AppRouter = () => {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/" element={<EventListPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/event/:id" element={<EventDetailPage />} />
            <Route path="/respond-rsvp" element={<RespondRSVPPage />} />

            {/* Protected Routes (Admin Only) */}
            <Route
                path="/create-event"
                element={
                    <ProtectedRoute roles={['admin']}>
                        <CreateEventPage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/event/:id/certificates"
                element={
                    <ProtectedRoute roles={['admin']}>
                        <CertificatePage />
                    </ProtectedRoute>
                }
            />
        </Routes>
    );
};

export default AppRouter;