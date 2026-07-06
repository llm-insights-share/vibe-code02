import type { LedgerType } from "../../shared/types.js";
import { addDays, formatDateOnly, monthsBetween, parseDateOnly } from "../../shared/dates.js";
import { decodeCursor, encodeCursor } from "../../shared/cursor.js";
import type { PointsStore } from "../../repositories/points/store.js";

export class MemberPointsService {
  constructor(private readonly store: PointsStore, private readonly clock: () => Date = () => new Date()) {}

  getSummary(memberId: string) {
    const account = this.store.getAccount(memberId);
    if (!account) {
      return {
        availableBalance: 0,
        frozenBalance: 0,
        expiringWithin30Days: 0,
        updatedAt: this.clock().toISOString()
      };
    }

    const expiringWithin30Days = this.store.sumExpiringWithin30Days(memberId, this.clock());
    const availableBalance = account.accountStatus === "frozen" ? 0 : account.availableBalance;

    const body: Record<string, unknown> = {
      availableBalance,
      frozenBalance: account.frozenBalance,
      expiringWithin30Days,
      updatedAt: account.updatedAt
    };

    if (account.accountStatus === "frozen" || account.accountStatus === "banned") {
      body.accountStatus = account.accountStatus;
    }

    return body;
  }

  listLedger(memberId: string, query: Record<string, string | undefined>) {
    const limitRaw = query.limit ? Number(query.limit) : 50;
    if (!Number.isInteger(limitRaw) || limitRaw < 1 || limitRaw > 200) {
      return { error: { status: 400, detail: "limit must be between 1 and 200" } } as const;
    }

    const today = this.clock();
    const defaultFrom = formatDateOnly(addDays(today, -90));
    const defaultTo = formatDateOnly(today);
    const fromDate = query.fromDate ?? defaultFrom;
    const toDate = query.toDate ?? defaultTo;

    const from = parseDateOnly(fromDate);
    const to = parseDateOnly(toDate);
    if (!from || !to) {
      return { error: { status: 400, detail: "fromDate and toDate must be YYYY-MM-DD" } } as const;
    }

    if (monthsBetween(from, to) > 24) {
      return { error: { status: 400, detail: "The maximum date range is 24 months" } } as const;
    }

    const type = query.type as LedgerType | undefined;
    if (type && !["EARN", "SPEND", "EXPIRE", "ADJUST", "FREEZE", "UNFREEZE"].includes(type)) {
      return { error: { status: 400, detail: "Invalid ledger type" } } as const;
    }

    const cursor = decodeCursor(query.cursor);
    const { items, hasMore } = this.store.listLedger({
      memberId,
      fromDate,
      toDate,
      type,
      cursor: cursor ?? undefined,
      limit: limitRaw
    });

    const nextCursor = hasMore && items.length > 0
      ? encodeCursor({
          occurredAt: items[items.length - 1].occurredAt,
          ledgerEntryId: items[items.length - 1].ledgerEntryId
        })
      : null;

    return {
      items: items.map((e) => ({
        ledgerEntryId: e.ledgerEntryId,
        type: e.type,
        delta: e.delta,
        balanceAfter: e.balanceAfter,
        summary: e.summary,
        occurredAt: e.occurredAt
      })),
      nextCursor
    };
  }

  getLedgerDetail(memberId: string, ledgerEntryId: string) {
    const entry = this.store.getLedgerEntry(ledgerEntryId);
    if (!entry) {
      return { error: { status: 404, detail: "Ledger entry not found" } } as const;
    }
    if (entry.memberId !== memberId) {
      return { error: { status: 403, detail: "Access denied" } } as const;
    }
    return {
      ledgerEntryId: entry.ledgerEntryId,
      type: entry.type,
      delta: entry.delta,
      balanceAfter: entry.balanceAfter,
      summary: entry.summary,
      occurredAt: entry.occurredAt,
      relatedOrderId: entry.relatedOrderId,
      ruleSnapshotId: entry.ruleSnapshotId
    };
  }
}
