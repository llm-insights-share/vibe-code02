import { describe, it, expect, beforeEach, beforeAll, afterAll, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { OverviewPage } from '../../../src/pages/member/points/OverviewPage';
import { login, logout } from '../../../src/shared/auth/session';
import * as redirect from '../../../src/shared/auth/redirect';

const server = setupServer();

beforeEach(() => {
  logout();
  login();
  server.resetHandlers();
});

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderOverview() {
  return render(
    <MemoryRouter initialEntries={['/member/points']}>
      <OverviewPage />
    </MemoryRouter>,
  );
}

describe('Member points overview portal', () => {
  it('Scenario: member opens points overview', async () => {
    server.use(
      http.get('/api/member/points/summary', () =>
        HttpResponse.json({
          availableBalance: 1500,
          frozenBalance: 200,
          expiringWithin30Days: 300,
          updatedAt: '2026-07-06T06:00:00Z',
        }),
      ),
    );
    renderOverview();
    await waitFor(() => expect(screen.getByText('1500')).toBeInTheDocument());
    expect(screen.getByText('200')).toBeInTheDocument();
    expect(screen.getByText('300')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '积分明细' })).toHaveAttribute('href', '/member/points/ledger');
  });

  it('Scenario: summary API failure shows retry', async () => {
    server.use(http.get('/api/member/points/summary', () => new HttpResponse(null, { status: 503 })));
    renderOverview();
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: '重试' })).toBeInTheDocument();
    expect(screen.queryByTestId('available-balance')).not.toBeInTheDocument();
  });

  it('Scenario: summary API unauthorized redirects to login', async () => {
    const redirectSpy = vi.spyOn(redirect, 'redirectToLogin').mockImplementation(() => {});
    server.use(http.get('/api/member/points/summary', () => new HttpResponse(null, { status: 401 })));
    renderOverview();
    await waitFor(() => expect(redirectSpy).toHaveBeenCalledWith('/member/points'));
    redirectSpy.mockRestore();
  });
});
