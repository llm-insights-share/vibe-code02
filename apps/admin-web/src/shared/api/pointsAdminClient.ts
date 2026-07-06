export type EarnRule = {
  ruleId: string;
  name: string;
  triggerType: string;
  rewardPoints?: number | null;
  accrualRate?: number | null;
  effectiveFrom: string;
  effectiveTo: string | null;
  enabled: boolean;
  createdAt?: string;
};

const base = '/api/admin/points';
const auth = { Authorization: 'Bearer admin:admin1:points:read,points:write' };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: { ...auth, 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

export function listEarnRules(): Promise<{ items: EarnRule[]; nextCursor: string | null }> {
  return request('/earn-rules');
}

export function createEarnRule(body: Record<string, unknown>): Promise<EarnRule> {
  return request('/earn-rules', { method: 'POST', body: JSON.stringify(body) });
}

export function updateEarnRule(ruleId: string, body: Record<string, unknown>): Promise<EarnRule> {
  return request(`/earn-rules/${ruleId}`, { method: 'PATCH', body: JSON.stringify(body) });
}
