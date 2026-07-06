import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { api, memberToken } from "./helpers.js";

describe("Member points ledger filter validation", () => {
  const { app } = createApp();

  it("Scenario: date range exceeds 24 months", async () => {
    const res = await api(app).getLedger(
      memberToken("M1"),
      "?fromDate=2022-01-01&toDate=2026-07-06"
    );

    expect(res.status).toBe(400);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
    expect(res.body.detail).toMatch(/24 months/i);
  });

  it("Scenario: valid type filter applied", async () => {
    const res = await api(app).getLedger(memberToken("M1"), "?type=EARN");

    expect(res.status).toBe(200);
    for (const item of res.body.items) {
      expect(item.type).toBe("EARN");
    }
  });
});
