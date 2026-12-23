import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { QueueProvider } from './context/QueueContext';
import { ToastProvider } from './context/ToastContext';
import { CustomerLayout } from './layouts/CustomerLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { ProtectedRoute } from './components/ProtectedRoute';

import { HomePage } from './pages/customer/HomePage';
import { GenerateTokenPage } from './pages/customer/GenerateTokenPage';
import { QueueStatusPage } from './pages/customer/QueueStatusPage';
import { QueueDisplayPage } from './pages/customer/QueueDisplayPage';
import { LoginPage } from './pages/auth/LoginPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminDepartments } from './pages/admin/DepartmentsPage';
import { AdminDoctors } from './pages/admin/DoctorsPage';
import { AdminCounters } from './pages/admin/CountersPage';
import { AdminStaff } from './pages/admin/StaffPage';
import { AdminReports } from './pages/admin/ReportsPage';
import {
  AdminCustomers,
  AdminTokens,
  AdminQueue,
  AdminSettings,
} from './pages/admin/AdminManagementPages';
import { StaffDashboard } from './pages/staff/StaffDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <QueueProvider>
            <ToastProvider>
              <Routes>
                {/* Public Customer Website — No Login Required */}
                <Route element={<CustomerLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/generate-token" element={<GenerateTokenPage />} />
                  <Route path="/queue-status" element={<QueueStatusPage />} />
                  <Route path="/queue-display" element={<QueueDisplayPage />} />
                </Route>

                {/* Separate Staff & Admin Login */}
                <Route path="/login" element={<LoginPage />} />

                {/* Protected Admin Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="departments" element={<AdminDepartments />} />
                  <Route path="doctors" element={<AdminDoctors />} />
                  <Route path="counters" element={<AdminCounters />} />
                  <Route path="staff" element={<AdminStaff />} />
                  <Route path="customers" element={<AdminCustomers />} />
                  <Route path="tokens" element={<AdminTokens />} />
                  <Route path="queue" element={<AdminQueue />} />
                  <Route path="reports" element={<AdminReports />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>

                {/* Protected Staff Routes */}
                <Route
                  path="/staff"
                  element={
                    <ProtectedRoute allowedRoles={['staff']}>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<StaffDashboard />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </ToastProvider>
          </QueueProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
