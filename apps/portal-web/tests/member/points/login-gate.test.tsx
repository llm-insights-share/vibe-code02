import { describe, it, expect, beforeEach, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { AppRoutes } from '../../../src/routes';
import { logout } from '../../../src/shared/auth/session';

const server = setupServer(
  http.get('/api/member/points/summary', () =>
    HttpResponse.json({ availableBalance: 0, frozenBalance: 0, expiringWithin30Days: 0, updatedAt: '2026-07-06T00:00:00Z' }),
  ),
  http.get('/api/member/points/ledger', () => HttpResponse.json({ items: [], nextCursor: null })),
);

beforeEach(() => logout());
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderRoutes(initialEntry: string) {
  const router = createMemoryRouter([{ path: '/*', element: <AppRoutes /> }], { initialEntries: [initialEntry] });
  render(<RouterProvider router={router} />);
  return router;
}

describe('Member points portal login gate', () => {
  it('Scenario: unauthenticated overview redirect', async () => {
    const router = renderRoutes('/member/points');
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
    expect(router.state.location.search).toBe('?returnUrl=%2Fmember%2Fpoints');
    expect(screen.getByRole('heading', { name: '登录' })).toBeInTheDocument();
  });

  it('Scenario: unauthenticated ledger redirect', async () => {
    const router = renderRoutes('/member/points/ledger');
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
    expect(router.state.location.search).toBe('?returnUrl=%2Fmember%2Fpoints%2Fledger');
  });

  it('Scenario: post-login returns to ledger', async () => {
    const router = renderRoutes('/login?returnUrl=%2Fmember%2Fpoints%2Fledger');
    await userEvent.click(screen.getByRole('button', { name: '登录' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/member/points/ledger'));
  });
});
