import { Router } from "express";
import type { AuthenticatedRequest } from "../../shared/auth.js";
import { sendProblem } from "../../shared/problem.js";
import type { MemberPointsService } from "../../services/points/memberPointsService.js";

function param(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

export function createMemberPointsRoutes(service: MemberPointsService): Router {
  const router = Router();

  router.get("/summary", (req: AuthenticatedRequest, res) => {
    const memberId = req.auth!.sub;
    res.json(service.getSummary(memberId));
  });

  router.get("/ledger", (req: AuthenticatedRequest, res) => {
    const memberId = req.auth!.sub;
    const result = service.listLedger(memberId, req.query as Record<string, string | undefined>);
    if ("error" in result && result.error) {
      sendProblem(res, result.error.status, "Bad Request", result.error.detail);
      return;
    }
    res.json(result);
  });

  router.get("/ledger/:ledgerEntryId", (req: AuthenticatedRequest, res) => {
    const memberId = req.auth!.sub;
    const result = service.getLedgerDetail(memberId, param(req.params.ledgerEntryId));
    if ("error" in result && result.error) {
      const title = result.error.status === 404 ? "Not Found" : "Forbidden";
      sendProblem(res, result.error.status, title, result.error.detail);
      return;
    }
    res.json(result);
  });

  return router;
}
