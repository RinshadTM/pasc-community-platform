import React, { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

// Public Pages
import { HomePage } from '@/pages/public/HomePage';
import { AboutPage } from '@/pages/public/AboutPage';
import { CommitteePage } from '@/pages/public/CommitteePage';
import { EventsPage } from '@/pages/public/EventsPage';
import { GalleryPage } from '@/pages/public/GalleryPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { RegisterPage } from '@/pages/public/RegisterPage';
import { LoginPage } from '@/pages/public/LoginPage';
import { MemberPortalPage } from '@/pages/public/MemberPortalPage';
import { VerifyMemberPage } from '@/pages/public/VerifyMemberPage';
import { PublicRulesPage } from '@/pages/public/PublicRulesPage';
import { PublicMinutesPage } from '@/pages/public/PublicMinutesPage';
import { PublicAnnouncementsPage } from '@/pages/public/PublicAnnouncementsPage';

// Admin Pages
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { MembersPage } from '@/pages/admin/MembersPage';
import { CommitteeAdminPage } from '@/pages/admin/CommitteeAdminPage';
import { PaymentsPage } from '@/pages/admin/PaymentsPage';
import { EventsAdminPage } from '@/pages/admin/EventsAdminPage';
import { GalleryAdminPage } from '@/pages/admin/GalleryAdminPage';
import { AnnouncementsAdminPage } from '@/pages/admin/AnnouncementsAdminPage';
import { MinutesPage } from '@/pages/admin/MinutesPage';
import { RulesPage } from '@/pages/admin/RulesPage';
import { DocumentsPage } from '@/pages/admin/DocumentsPage';
import { ReportsPage } from '@/pages/admin/ReportsPage';
import { SettingsPage } from '@/pages/admin/SettingsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const ADMIN_ROLES = ['Super Admin', 'Admin'];

export function AppRoutes() {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* Public Website Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/committee" element={<CommitteePage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/rules" element={<PublicRulesPage />} />
          <Route path="/minutes" element={<PublicMinutesPage />} />
          <Route path="/announcements" element={<PublicAnnouncementsPage />} />
          <Route path="/verify/:token" element={<VerifyMemberPage />} />

          {/* Authenticated Member Portal */}
          <Route
            path="/member"
            element={
              <ProtectedRoute>
                <MemberPortalPage />
              </ProtectedRoute>
            }
          />

          {/* Protected Admin Dashboard Routes */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/members"
            element={
              <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                <MembersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/committee"
            element={
              <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                <CommitteeAdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/payments"
            element={
              <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                <PaymentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/events"
            element={
              <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                <EventsAdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/gallery"
            element={
              <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                <GalleryAdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/announcements"
            element={
              <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                <AnnouncementsAdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/minutes"
            element={
              <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                <MinutesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/rules"
            element={
              <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                <RulesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/documents"
            element={
              <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                <DocumentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                <ReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                <SettingsPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </>
  );
}
