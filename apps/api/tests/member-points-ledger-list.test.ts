import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { api, memberToken } from "./helpers.js";

describe("Member points ledger list endpoint", () => {
  const { app } = createApp();

  it("Scenario: default ledger page", async () => {
    const res = await api(app).getLedger(memberToken("M1"));

    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeLessThanOrEqual(50);
    for (const item of res.body.items) {
      expect(item).toMatchObject({
        ledgerEntryId: expect.any(String),
        type: expect.any(String),
        delta: expect.any(Number),
        balanceAfter: expect.any(Number),
        summary: expect.any(String),
        occurredAt: expect.any(String)
      });
      expect(item.balanceAfter).toBeGreaterThanOrEqual(0);
    }
  });

  it("Scenario: cursor pagination returns next page", async () => {
    const first = await api(app).getLedger(memberToken("M1"), "?limit=50");
    expect(first.status).toBe(200);
    expect(first.body.nextCursor).toBeTruthy();

    const second = await api(app).getLedger(
      memberToken("M1"),
      `?limit=50&cursor=${encodeURIComponent(first.body.nextCursor)}`
    );

    expect(second.status).toBe(200);
    const firstIds = new Set(first.body.items.map((i: { ledgerEntryId: string }) => i.ledgerEntryId));
    for (const item of second.body.items) {
      expect(firstIds.has(item.ledgerEntryId)).toBe(false);
    }
  });

  it("Scenario: empty ledger returns empty items", async () => {
    const res = await api(app).getLedger(memberToken("M3"));

    expect(res.status).toBe(200);
    expect(res.body.items).toEqual([]);
    expect(res.body.nextCursor).toBeNull();
  });

  it("Scenario: ledger list rejects limit above maximum", async () => {
    const res = await api(app).getLedger(memberToken("M1"), "?limit=201");

    expect(res.status).toBe(400);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
  });
});
