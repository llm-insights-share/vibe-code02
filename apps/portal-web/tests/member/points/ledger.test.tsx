import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { LedgerPage } from '../../../src/pages/member/points/LedgerPage';
import { login, logout } from '../../../src/shared/auth/session';

const server = setupServer();

beforeEach(() => {
  logout();
  login();
  server.resetHandlers();
});

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderLedger() {
  return render(
    <MemoryRouter initialEntries={['/member/points/ledger']}>
      <LedgerPage />
    </MemoryRouter>,
  );
}

const sampleItems = [
  {
    ledgerEntryId: 'LE-100',
    type: 'EARN',
    delta: 120,
    balanceAfter: 1500,
    summary: '订单消费返积分',
    occurredAt: '2026-07-01T10:00:00Z',
  },
  {
    ledgerEntryId: 'LE-99',
    type: 'SPEND',
    delta: -20,
    balanceAfter: 1380,
    summary: '抵扣',
    occurredAt: '2026-06-30T10:00:00Z',
  },
];

describe('Member points ledger portal', () => {
  it('Scenario: member views default ledger list', async () => {
    server.use(http.get('/api/member/points/ledger', () => HttpResponse.json({ items: sampleItems, nextCursor: null })));
    renderLedger();
    await waitFor(() => expect(screen.getByTestId('ledger-row-LE-100')).toBeInTheDocument());
    expect(screen.getByText('1500')).toBeInTheDocument();
    expect(screen.getByText('订单消费返积分')).toBeInTheDocument();
  });

  it('Scenario: member applies type filter', async () => {
    let requestedUrl = '';
    server.use(
      http.get('/api/member/points/ledger', ({ request }) => {
        requestedUrl = request.url;
        const items = requestedUrl.includes('type=EARN') ? [sampleItems[0]] : sampleItems;
        return HttpResponse.json({ items, nextCursor: null });
      }),
    );
    renderLedger();
    await waitFor(() => expect(screen.getByTestId('ledger-row-LE-100')).toBeInTheDocument());
    await userEvent.selectOptions(screen.getByLabelText('类型'), 'EARN');
    await userEvent.click(screen.getByRole('button', { name: '筛选' }));
    await waitFor(() => expect(requestedUrl).toContain('type=EARN'));
    expect(screen.queryByTestId('ledger-row-LE-99')).not.toBeInTheDocument();
  });

  it('Scenario: member expands ledger entry detail', async () => {
    server.use(
      http.get('/api/member/points/ledger', () => HttpResponse.json({ items: sampleItems, nextCursor: null })),
      http.get('/api/member/points/ledger/LE-100', () =>
        HttpResponse.json({ ...sampleItems[0], relatedOrderId: 'ORD-9', ruleSnapshotId: null }),
      ),
    );
    renderLedger();
    await waitFor(() => expect(screen.getByTestId('ledger-row-LE-100')).toBeInTheDocument());
    await userEvent.click(screen.getByRole('button', { name: '详情 LE-100' }));
    await waitFor(() => expect(screen.getByTestId('ledger-detail-panel')).toHaveTextContent('ORD-9'));
  });

  it('Scenario: empty ledger shows guidance', async () => {
    server.use(http.get('/api/member/points/ledger', () => HttpResponse.json({ items: [], nextCursor: null })));
    renderLedger();
    await waitFor(() => expect(screen.getByTestId('empty-state')).toBeInTheDocument());
    expect(screen.getByRole('link', { name: '返回积分中心' })).toHaveAttribute('href', '/member/points');
  });

  it('Scenario: ledger entry detail not found shows error', async () => {
    server.use(
      http.get('/api/member/points/ledger', () => HttpResponse.json({ items: sampleItems, nextCursor: null })),
      http.get('/api/member/points/ledger/LE-100', () => new HttpResponse(null, { status: 404 })),
    );
    renderLedger();
    await waitFor(() => expect(screen.getByTestId('ledger-row-LE-100')).toBeInTheDocument());
    await userEvent.click(screen.getByRole('button', { name: '详情 LE-100' }));
    await waitFor(() => expect(screen.getByText('流水记录不存在')).toBeInTheDocument());
    expect(screen.getByTestId('ledger-row-LE-100')).toBeInTheDocument();
  });

  it('Scenario: ledger list API failure shows retry', async () => {
    server.use(http.get('/api/member/points/ledger', () => new HttpResponse(null, { status: 503 })));
    renderLedger();
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(screen.queryByTestId('ledger-row-LE-100')).not.toBeInTheDocument();
  });
});
