import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { api, memberToken } from "./helpers.js";

describe("Member points access authorization", () => {
  const { app } = createApp();

  it("Scenario: missing bearer token on summary", async () => {
    const res = await api(app).getSummary();

    expect(res.status).toBe(401);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
    expect(res.body).toMatchObject({
      type: expect.any(String),
      title: expect.any(String),
      status: 401,
      detail: expect.any(String)
    });
  });

  it("Scenario: cross-member ledger access denied", async () => {
    const res = await api(app).getLedgerDetail(memberToken("M1"), "LE-owned-by-M2");

    expect(res.status).toBe(403);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
    expect(res.body.status).toBe(403);
  });

  it("Scenario: missing bearer token on ledger list", async () => {
    const res = await api(app).getLedger("");

    expect(res.status).toBe(401);
    expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
  });
});
