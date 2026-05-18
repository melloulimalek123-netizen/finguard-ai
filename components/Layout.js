'use client';

import EcosystemNavigation from './EcosystemNavigation';
import ProtectedRoute from './ProtectedRoute';
import PurchaseWidget from './PurchaseWidget';

export default function Layout({ children }) {
  return (
    <ProtectedRoute>
      <div className="layout-container" style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-black)' }}>
        <EcosystemNavigation />
        <main className="fade-in main-content">
          {children}
        </main>
        <PurchaseWidget />
      </div>
      <style>{`
        .main-content {
          flex: 1;
          padding: 2rem 1.5rem 100px 1.5rem;
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
        }
        @media (min-width: 768px) {
          .main-content {
            margin-left: 250px; /* Width of sidebar */
            padding-bottom: 2rem;
          }
        }
      `}</style>
    </ProtectedRoute>
  );
}
