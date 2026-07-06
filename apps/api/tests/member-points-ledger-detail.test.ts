import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { api, memberToken } from "./helpers.js";

describe("Member points ledger entry detail endpoint", () => {
  const { app } = createApp();

  it("Scenario: member opens ledger entry detail", async () => {
    const res = await api(app).getLedgerDetail(memberToken("M1"), "LE-100");

    expect(res.status).toBe(200);
    expect(res.body.ledgerEntryId).toBe("LE-100");
    expect(res.body.relatedOrderId).toBe("ORD-9");
    expect(res.body.balanceAfter).toBeGreaterThanOrEqual(0);
  });

  it("Scenario: ledger entry not found", async () => {
    const res = await api(app).getLedgerDetail(memberToken("M1"), "LE-missing");

    expect(res.status).toBe(404);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
    expect(res.body.status).toBe(404);
    expect(res.body.detail).toBeTruthy();
  });
});
