import { describe, it, expect, beforeEach, beforeAll, afterAll, afterEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { OverviewPage } from '../../../src/pages/member/points/OverviewPage';
import { LedgerPage } from '../../../src/pages/member/points/LedgerPage';
import { login, logout } from '../../../src/shared/auth/session';
import { pageMeta } from '../../../src/shared/seo/pageMeta';

const server = setupServer();

beforeEach(() => {
  logout();
  login();
});

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('Portal SEO metadata', () => {
  it('sets noindex overview metadata', async () => {
    server.use(
      http.get('/api/member/points/summary', () =>
        HttpResponse.json({ availableBalance: 0, frozenBalance: 0, expiringWithin30Days: 0, updatedAt: '2026-07-06T00:00:00Z' }),
      ),
    );
    render(
      <MemoryRouter>
        <OverviewPage />
      </MemoryRouter>,
    );
    await waitFor(() => expect(document.title).toBe(pageMeta.overview.title));
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow');
  });

  it('sets noindex ledger metadata', async () => {
    server.use(http.get('/api/member/points/ledger', () => HttpResponse.json({ items: [], nextCursor: null })));
    render(
      <MemoryRouter>
        <LedgerPage />
      </MemoryRouter>,
    );
    await waitFor(() => expect(document.title).toBe(pageMeta.ledger.title));
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow');
  });
});
