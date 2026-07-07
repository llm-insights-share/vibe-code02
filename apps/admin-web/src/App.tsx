import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

const EarnRulesListPage = lazy(() => import('./pages/points/EarnRulesListPage').then((m) => ({ default: m.EarnRulesListPage })));
const EarnRuleFormPage = lazy(() => import('./pages/points/EarnRuleFormPage').then((m) => ({ default: m.EarnRuleFormPage })));

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div>Loading...</div>}>
        <Routes>
          <Route path="/" element={<Navigate to="/admin/points/earn-rules" replace />} />
          <Route path="/admin/points/earn-rules" element={<EarnRulesListPage />} />
          <Route path="/admin/points/earn-rules/new" element={<EarnRuleFormPage />} />
          <Route path="/admin/points/earn-rules/:ruleId/edit" element={<EarnRuleFormPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
