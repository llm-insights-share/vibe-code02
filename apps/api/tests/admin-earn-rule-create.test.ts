import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { adminWriteToken, api, memberToken } from "./helpers.js";

const validBody = {
  name: "Purchase 1%",
  triggerType: "ORDER_PAID",
  accrualRate: 1.0,
  effectiveFrom: "2026-07-01T00:00:00Z",
  enabled: true
};

describe("Admin earn rule create endpoint", () => {
  it("Scenario: admin creates purchase accrual rule", async () => {
    const { app } = createApp();
    const res = await api(app).createEarnRule(adminWriteToken, validBody);

    expect(res.status).toBe(201);
    expect(res.body.ruleId).toBeTruthy();
    expect(res.body.triggerType).toBe("ORDER_PAID");
  });

  it("Scenario: invalid reward payload rejected", async () => {
    const { app } = createApp();
    const res = await api(app).createEarnRule(adminWriteToken, {
      name: "No reward",
      triggerType: "ORDER_PAID",
      effectiveFrom: "2026-07-01T00:00:00Z",
      enabled: true
    });

    expect(res.status).toBe(400);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
  });

  it("Scenario: negative reward points rejected", async () => {
    const { app } = createApp();
    const res = await api(app).createEarnRule(adminWriteToken, {
      name: "Bad Rule",
      triggerType: "ORDER_PAID",
      rewardPoints: -100,
      effectiveFrom: "2026-07-01T00:00:00Z",
      enabled: true
    });

    expect(res.status).toBe(400);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
    expect(res.body.detail).toMatch(/rewardPoints must be greater than 0/i);
  });

  it("Scenario: negative accrual rate rejected", async () => {
    const { app } = createApp();
    const res = await api(app).createEarnRule(adminWriteToken, {
      name: "Bad Rate",
      triggerType: "ORDER_PAID",
      accrualRate: -0.5,
      effectiveFrom: "2026-07-01T00:00:00Z",
      enabled: true
    });

    expect(res.status).toBe(400);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
    expect(res.body.detail).toMatch(/accrualRate must be greater than 0/i);
  });

  it("Scenario: unauthenticated admin create denied", async () => {
    const { app } = createApp();
    const res = await api(app).createEarnRule("", validBody);

    expect(res.status).toBe(401);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
  });

  it("Scenario: member token cannot create earn rule", async () => {
    const { app } = createApp();
    const res = await api(app).createEarnRule(memberToken("M1"), validBody);

    expect(res.status).toBe(403);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
  });
});
