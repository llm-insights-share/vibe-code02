import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { EarnRulesListPage } from '../../src/pages/points/EarnRulesListPage';
import { EarnRuleFormPage } from '../../src/pages/points/EarnRuleFormPage';

const server = setupServer();

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const sampleRule = {
  ruleId: 'ER-1',
  name: 'Purchase 1%',
  triggerType: 'ORDER_PAID',
  accrualRate: 1,
  effectiveFrom: '2026-07-01T00:00:00Z',
  effectiveTo: null,
  enabled: true,
};

describe('Admin earn rule list endpoint', () => {
  it('Scenario: admin lists earn rules with default page size', async () => {
    server.use(http.get('/api/admin/points/earn-rules', () => HttpResponse.json({ items: [sampleRule], nextCursor: null })));
    render(
      <MemoryRouter initialEntries={['/admin/points/earn-rules']}>
        <EarnRulesListPage />
      </MemoryRouter>,
    );
    await waitFor(() => expect(screen.getByTestId('rule-row-ER-1')).toBeInTheDocument());
    expect(screen.getByText('ORDER_PAID')).toBeInTheDocument();
  });
});

describe('Admin earn rule create endpoint', () => {
  it('Scenario: admin creates purchase accrual rule', async () => {
    server.use(
      http.post('/api/admin/points/earn-rules', async ({ request }) => {
        const body = await request.json();
        return HttpResponse.json({ ruleId: 'ER-new', ...body, createdAt: '2026-07-06T00:00:00Z' }, { status: 201 });
      }),
    );
    render(
      <MemoryRouter initialEntries={['/admin/points/earn-rules/new']}>
        <Routes>
          <Route path="/admin/points/earn-rules/new" element={<EarnRuleFormPage />} />
          <Route path="/admin/points/earn-rules" element={<div>列表页</div>} />
        </Routes>
      </MemoryRouter>,
    );
    await userEvent.type(screen.getByLabelText('规则名称'), 'Purchase 1%');
    await userEvent.type(screen.getByLabelText('倍率'), '1');
    await userEvent.click(screen.getByRole('button', { name: '保存' }));
    await waitFor(() => expect(screen.getByText('列表页')).toBeInTheDocument());
  });
});

describe('Admin earn rule update endpoint', () => {
  it('Scenario: admin disables earn rule', async () => {
    let patchBody: Record<string, unknown> | null = null;
    server.use(
      http.patch('/api/admin/points/earn-rules/ER-1', async ({ request }) => {
        patchBody = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ ...sampleRule, ...patchBody });
      }),
    );
    render(
      <MemoryRouter initialEntries={["/admin/points/earn-rules/ER-1/edit"]}>
        <Routes>
          <Route path="/admin/points/earn-rules/:ruleId/edit" element={<EarnRuleFormPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await userEvent.type(screen.getByLabelText('规则名称'), 'Purchase 1%');
    await userEvent.click(screen.getByLabelText('启用'));
    await userEvent.click(screen.getByRole('button', { name: '保存' }));
    await waitFor(() => expect(patchBody).toMatchObject({ enabled: false }));
  });
});
