import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { adminReadToken, adminWriteToken, api, memberToken } from "./helpers.js";

describe("Admin earn rule list endpoint", () => {
  it("Scenario: admin lists earn rules with default page size", async () => {
    const { app } = createApp();
    const res = await api(app).listEarnRules(adminWriteToken);

    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeLessThanOrEqual(50);
  });

  it("Scenario: non-admin denied earn rule list", async () => {
    const { app } = createApp();
    const res = await api(app).listEarnRules(memberToken("M1"));

    expect(res.status).toBe(403);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
  });

  it("Scenario: unauthenticated admin list denied", async () => {
    const { app } = createApp();
    const res = await api(app).listEarnRules();

    expect(res.status).toBe(401);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
  });

});
