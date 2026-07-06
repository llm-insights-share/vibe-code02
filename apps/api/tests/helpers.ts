import request from "supertest";
import type { Express } from "express";

export const memberToken = (memberId: string) => `Bearer test.member.${memberId}`;
export const adminWriteToken = "Bearer test.admin.points:write";
export const adminReadToken = "Bearer test.admin.points:read";

function withAuth(req: request.Test, token?: string) {
  return token ? req.set("Authorization", token) : req;
}

export function api(app: Express) {
  return {
    getSummary: (token?: string) => withAuth(request(app).get("/api/member/points/summary"), token),
    getLedger: (token?: string, query = "") =>
      withAuth(request(app).get(`/api/member/points/ledger${query}`), token),
    getLedgerDetail: (token: string, id: string) =>
      request(app).get(`/api/member/points/ledger/${id}`).set("Authorization", token),
    createEarnRule: (token: string | undefined, body: Record<string, unknown>) =>
      withAuth(request(app).post("/api/admin/points/earn-rules").send(body), token),
    patchEarnRule: (token: string | undefined, id: string, body: Record<string, unknown>) =>
      withAuth(request(app).patch(`/api/admin/points/earn-rules/${id}`).send(body), token),
    listEarnRules: (token?: string) =>
      withAuth(request(app).get("/api/admin/points/earn-rules"), token)
  };
}
