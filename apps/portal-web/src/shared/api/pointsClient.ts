import { redirectToLogin } from '../auth/redirect';

export type PointsSummary = {
  availableBalance: number;
  frozenBalance: number;
  expiringWithin30Days: number;
  updatedAt: string;
  accountStatus?: 'frozen' | 'banned';
};

export type LedgerItem = {
  ledgerEntryId: string;
  type: string;
  delta: number;
  balanceAfter: number;
  summary: string;
  occurredAt: string;
};

export type LedgerDetail = LedgerItem & {
  relatedOrderId: string | null;
  ruleSnapshotId: string | null;
};

const base = '/api/member/points';

async function request<T>(path: string, init?: RequestInit, returnPath?: string): Promise<T> {
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      Authorization: 'Bearer test.member.M1',
      ...(init?.headers ?? {}),
    },
  });
  if (res.status === 401) {
    redirectToLogin(returnPath ?? '/member/points');
    throw new Error('unauthorized');
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

export function fetchSummary(returnPath = '/member/points'): Promise<PointsSummary> {
  return request<PointsSummary>('/summary', undefined, returnPath);
}

export function fetchLedger(
  params: Record<string, string> = {},
  returnPath = '/member/points/ledger',
): Promise<{ items: LedgerItem[]; nextCursor: string | null }> {
  const qs = new URLSearchParams(params).toString();
  const path = qs ? `/ledger?${qs}` : '/ledger';
  return request(path, undefined, returnPath);
}

export function fetchLedgerDetail(id: string, returnPath = '/member/points/ledger'): Promise<LedgerDetail> {
  return request<LedgerDetail>(`/ledger/${id}`, undefined, returnPath);
}
