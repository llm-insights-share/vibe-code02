import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { adminWriteToken, api } from "./helpers.js";

describe("Admin earn rule update endpoint", () => {
  it("Scenario: admin disables earn rule", async () => {
    const { app } = createApp();
    const res = await api(app).patchEarnRule(adminWriteToken, "ER-1", { enabled: false });

    expect(res.status).toBe(200);
    expect(res.body.enabled).toBe(false);
  });

  it("Scenario: update unknown rule returns 404", async () => {
    const { app } = createApp();
    const res = await api(app).patchEarnRule(adminWriteToken, "ER-missing", { enabled: false });

    expect(res.status).toBe(404);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
    expect(res.body.status).toBe(404);
    expect(res.body.detail).toBeTruthy();
  });

  it("Scenario: negative reward points on update rejected", async () => {
    const { app } = createApp();
    const res = await api(app).patchEarnRule(adminWriteToken, "ER-1", { rewardPoints: -50 });

    expect(res.status).toBe(400);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
  });

  it("Scenario: unauthenticated admin update denied", async () => {
    const { app } = createApp();
    const res = await api(app).patchEarnRule("", "ER-1", { enabled: false });

    expect(res.status).toBe(401);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
  });
});
