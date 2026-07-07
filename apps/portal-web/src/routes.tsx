import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth } from './components/RequireAuth';
import { LoginPage } from './pages/LoginPage';

const OverviewPage = lazy(() => import('./pages/member/points/OverviewPage').then((m) => ({ default: m.OverviewPage })));
const LedgerPage = lazy(() => import('./pages/member/points/LedgerPage').then((m) => ({ default: m.LedgerPage })));

export function AppRoutes() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>
        <Route path="/" element={<Navigate to="/member/points" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/member/points"
          element={
            <RequireAuth>
              <OverviewPage />
            </RequireAuth>
          }
        />
        <Route
          path="/member/points/ledger"
          element={
            <RequireAuth>
              <LedgerPage />
            </RequireAuth>
          }
        />
      </Routes>
    </Suspense>
  );
}
