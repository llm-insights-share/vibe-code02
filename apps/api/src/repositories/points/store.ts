import type {
  BalanceLot,
  EarnRule,
  LedgerEntry,
  LedgerType,
  PointsAccount
} from "../../shared/types.js";

export interface LedgerQuery {
  memberId: string;
  fromDate: string;
  toDate: string;
  type?: LedgerType;
  cursor?: { occurredAt: string; ledgerEntryId: string };
  limit: number;
}

export interface PointsStore {
  getAccount(memberId: string): PointsAccount | undefined;
  listLedger(query: LedgerQuery): { items: LedgerEntry[]; hasMore: boolean };
  getLedgerEntry(ledgerEntryId: string): LedgerEntry | undefined;
  sumExpiringWithin30Days(memberId: string, today: Date): number;
  listEarnRules(cursor: { ruleId: string } | null, limit: number): { items: EarnRule[]; hasMore: boolean };
  getEarnRule(ruleId: string): EarnRule | undefined;
  createEarnRule(input: Omit<EarnRule, "ruleId" | "createdAt" | "updatedAt">): EarnRule;
  updateEarnRule(ruleId: string, patch: Partial<EarnRule>): EarnRule | undefined;
  reset(data?: SeedData): void;
}

export interface SeedData {
  accounts: PointsAccount[];
  ledger: LedgerEntry[];
  lots: BalanceLot[];
  earnRules: EarnRule[];
}

function compareLedgerDesc(a: LedgerEntry, b: LedgerEntry): number {
  const t = b.occurredAt.localeCompare(a.occurredAt);
  if (t !== 0) return t;
  return b.ledgerEntryId.localeCompare(a.ledgerEntryId);
}

export function createInMemoryStore(seed?: SeedData): PointsStore {
  let accounts = new Map<string, PointsAccount>();
  let ledger: LedgerEntry[] = [];
  let lots: BalanceLot[] = [];
  let earnRules: EarnRule[] = [];
  let nextRuleSeq = 1;

  const applySeed = (data?: SeedData) => {
    accounts = new Map((data?.accounts ?? []).map((a) => [a.memberId, { ...a }]));
    ledger = (data?.ledger ?? []).map((e) => ({ ...e }));
    lots = (data?.lots ?? []).map((l) => ({ ...l }));
    earnRules = (data?.earnRules ?? []).map((r) => ({ ...r }));
    nextRuleSeq = earnRules.length + 1;
  };

  applySeed(seed);

  return {
    reset(data) {
      applySeed(data);
    },
    getAccount(memberId) {
      return accounts.get(memberId);
    },
    listLedger(query) {
      const filtered = ledger
        .filter((e) => e.memberId === query.memberId)
        .filter((e) => e.occurredAt.slice(0, 10) >= query.fromDate && e.occurredAt.slice(0, 10) <= query.toDate)
        .filter((e) => (query.type ? e.type === query.type : true))
        .filter((e) => {
          if (!query.cursor) return true;
          return (
            e.occurredAt < query.cursor.occurredAt ||
            (e.occurredAt === query.cursor.occurredAt && e.ledgerEntryId < query.cursor.ledgerEntryId)
          );
        })
        .sort(compareLedgerDesc);

      const items = filtered.slice(0, query.limit);
      const hasMore = filtered.length > query.limit;
      return { items, hasMore };
    },
    getLedgerEntry(ledgerEntryId) {
      return ledger.find((e) => e.ledgerEntryId === ledgerEntryId);
    },
    sumExpiringWithin30Days(memberId, today) {
      const end = new Date(today);
      end.setUTCDate(end.getUTCDate() + 30);
      const startKey = today.toISOString().slice(0, 10);
      const endKey = end.toISOString().slice(0, 10);
      return lots
        .filter((l) => l.memberId === memberId && l.remainingAmount > 0)
        .filter((l) => l.expiresAt >= startKey && l.expiresAt <= endKey)
        .reduce((sum, l) => sum + l.remainingAmount, 0);
    },
    listEarnRules(cursor, limit) {
      const sorted = [...earnRules].sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom) || b.ruleId.localeCompare(a.ruleId));
      const filtered = cursor
        ? sorted.filter((r) => r.ruleId < cursor.ruleId)
        : sorted;
      const items = filtered.slice(0, limit);
      const hasMore = filtered.length > limit;
      return { items, hasMore };
    },
    getEarnRule(ruleId) {
      return earnRules.find((r) => r.ruleId === ruleId);
    },
    createEarnRule(input) {
      const now = new Date().toISOString();
      const rule: EarnRule = {
        ...input,
        ruleId: `ER-${nextRuleSeq++}`,
        createdAt: now,
        updatedAt: now
      };
      earnRules.push(rule);
      return rule;
    },
    updateEarnRule(ruleId, patch) {
      const idx = earnRules.findIndex((r) => r.ruleId === ruleId);
      if (idx < 0) return undefined;
      const updated = { ...earnRules[idx], ...patch, updatedAt: new Date().toISOString() };
      earnRules[idx] = updated;
      return updated;
    }
  };
}
