import { Router } from "express";
import type { EarnRulesService } from "../../services/points/earnRulesService.js";
import { requireAnyAdminRole } from "../../shared/auth.js";
import { sendProblem } from "../../shared/problem.js";

function param(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

export function createAdminEarnRulesRoutes(service: EarnRulesService): Router {
  const router = Router();

  router.get("/earn-rules", requireAnyAdminRole("points:read", "points:write"), (req, res) => {
    const result = service.list(req.query as Record<string, string | undefined>);
    if ("error" in result && result.error) {
      sendProblem(res, result.error.status, "Bad Request", result.error.detail);
      return;
    }
    res.json(result);
  });

  router.post("/earn-rules", requireAnyAdminRole("points:write"), (req, res) => {
    const result = service.create(req.body ?? {});
    if ("error" in result && result.error) {
      sendProblem(res, result.error.status, "Bad Request", result.error.detail);
      return;
    }
    res.status(201).json(result.rule);
  });

  router.patch("/earn-rules/:ruleId", requireAnyAdminRole("points:write"), (req, res) => {
    const result = service.update(param(req.params.ruleId), req.body ?? {});
    if ("error" in result && result.error) {
      const title = result.error.status === 404 ? "Not Found" : "Bad Request";
      sendProblem(res, result.error.status, title, result.error.detail);
      return;
    }
    res.json(result.rule);
  });

  return router;
}
