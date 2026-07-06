import type { SeedData } from "./store.js";

const now = new Date("2026-07-06T06:00:00.000Z");

function daysAgo(n: number): string {
  const d = new Date(now);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString();
}

function makeLedgerEntries(memberId: string, count: number): import("../../shared/types.js").LedgerEntry[] {
  const entries = [] as import("../../shared/types.js").LedgerEntry[];
  for (let i = 0; i < count; i++) {
    entries.push({
      ledgerEntryId: `LE-${memberId}-${String(i + 1).padStart(3, "0")}`,
      memberId,
      type: i % 2 === 0 ? "EARN" : "SPEND",
      delta: i % 2 === 0 ? 100 : -50,
      balanceAfter: Math.max(0, 1000 - i * 10),
      summary: i % 2 === 0 ? "订单消费返积分" : "积分抵扣",
      occurredAt: daysAgo(i),
      relatedOrderId: i % 2 === 0 ? `ORD-${i}` : null,
      ruleSnapshotId: null,
      createdAt: daysAgo(i)
    });
  }
  return entries;
}

export const defaultSeed: SeedData = {
  accounts: [
    {
      memberId: "M1",
      availableBalance: 1500,
      frozenBalance: 200,
      accountStatus: "active",
      updatedAt: now.toISOString()
    },
    {
      memberId: "M2",
      availableBalance: 1200,
      frozenBalance: 0,
      accountStatus: "frozen",
      updatedAt: now.toISOString()
    },
    {
      memberId: "M3",
      availableBalance: 0,
      frozenBalance: 0,
      accountStatus: "active",
      updatedAt: now.toISOString()
    }
  ],
  ledger: [
    {
      ledgerEntryId: "LE-100",
      memberId: "M1",
      type: "EARN",
      delta: 120,
      balanceAfter: 1500,
      summary: "订单消费返积分",
      occurredAt: "2026-07-01T10:00:00.000Z",
      relatedOrderId: "ORD-9",
      ruleSnapshotId: "RS-1",
      createdAt: "2026-07-01T10:00:00.000Z"
    },
    {
      ledgerEntryId: "LE-owned-by-M2",
      memberId: "M2",
      type: "EARN",
      delta: 80,
      balanceAfter: 1200,
      summary: "M2 entry",
      occurredAt: "2026-07-02T10:00:00.000Z",
      relatedOrderId: null,
      ruleSnapshotId: null,
      createdAt: "2026-07-02T10:00:00.000Z"
    },
    ...makeLedgerEntries("M1", 55).filter((e) => e.ledgerEntryId !== "LE-M1-001")
  ],
  lots: [
    {
      lotId: "LOT-1",
      memberId: "M1",
      remainingAmount: 300,
      expiresAt: "2026-07-20",
      sourceLedgerEntryId: "LE-100",
      createdAt: now.toISOString()
    }
  ],
  earnRules: [
    {
      ruleId: "ER-1",
      name: "Purchase 1%",
      triggerType: "ORDER_PAID",
      rewardPoints: null,
      accrualRate: 1,
      effectiveFrom: "2026-07-01T00:00:00.000Z",
      effectiveTo: null,
      enabled: true,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }
  ]
};
