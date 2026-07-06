import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { api, memberToken } from "./helpers.js";

describe("Member points summary endpoint", () => {
  const { app } = createApp();

  it("Scenario: authenticated member reads summary", async () => {
    const res = await api(app).getSummary(memberToken("M1"));

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      availableBalance: expect.any(Number),
      frozenBalance: expect.any(Number),
      expiringWithin30Days: expect.any(Number),
      updatedAt: expect.any(String)
    });
    expect(res.body.availableBalance).toBeGreaterThanOrEqual(0);
    expect(res.body.frozenBalance).toBeGreaterThanOrEqual(0);
    expect(res.body.expiringWithin30Days).toBeGreaterThanOrEqual(0);
  });

  it("Scenario: frozen member sees zero available balance", async () => {
    const res = await api(app).getSummary(memberToken("M2"));

    expect(res.status).toBe(200);
    expect(res.body.availableBalance).toBe(0);
    expect(res.body.accountStatus).toBe("frozen");
  });
});
