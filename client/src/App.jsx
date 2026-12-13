import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AppRoutes } from '@/routes/AppRoutes';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { AuthProvider } from '@/context/AuthContext';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <ErrorBoundary>
            <AppRoutes />
          </ErrorBoundary>
        </AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3800,
            style: {
              background: '#022C22',
              color: '#F8FAF9',
              border: '1px solid rgba(212, 175, 55, 0.35)',
              borderRadius: '14px',
              fontSize: '14px',
              padding: '12px 16px',
            },
            success: {
              iconTheme: {
                primary: '#D4AF37',
                secondary: '#022C22',
              },
            },
          }}
        />
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
