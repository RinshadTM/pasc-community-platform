import React, { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Public Pages
import { HomePage } from '@/pages/public/HomePage';
import { AboutPage } from '@/pages/public/AboutPage';
import { CommitteePage } from '@/pages/public/CommitteePage';
import { EventsPage } from '@/pages/public/EventsPage';
import { GalleryPage } from '@/pages/public/GalleryPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { RegisterPage } from '@/pages/public/RegisterPage';

// Admin Pages
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { MembersPage } from '@/pages/admin/MembersPage';
import { CommitteeAdminPage } from '@/pages/admin/CommitteeAdminPage';
import { PaymentsPage } from '@/pages/admin/PaymentsPage';
import { EventsAdminPage } from '@/pages/admin/EventsAdminPage';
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

          {/* Admin Dashboard Routes */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/members" element={<MembersPage />} />
          <Route path="/admin/committee" element={<CommitteeAdminPage />} />
          <Route path="/admin/payments" element={<PaymentsPage />} />
          <Route path="/admin/events" element={<EventsAdminPage />} />
          <Route path="/admin/minutes" element={<MinutesPage />} />
          <Route path="/admin/rules" element={<RulesPage />} />
          <Route path="/admin/documents" element={<DocumentsPage />} />
          <Route path="/admin/reports" element={<ReportsPage />} />
          <Route path="/admin/settings" element={<SettingsPage />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </>
  );
}
