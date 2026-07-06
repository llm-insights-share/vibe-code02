import express from "express";
import { requireAuth } from "./shared/auth.js";
import { createInMemoryStore } from "./repositories/points/store.js";
import { defaultSeed } from "./repositories/points/seed.js";
import { MemberPointsService } from "./services/points/memberPointsService.js";
import { EarnRulesService } from "./services/points/earnRulesService.js";
import { createMemberPointsRoutes } from "./routes/points/memberRoutes.js";
import { createAdminEarnRulesRoutes } from "./routes/points/adminRoutes.js";
import type { PointsStore } from "./repositories/points/store.js";

export interface AppOptions {
  store?: PointsStore;
  now?: () => Date;
}

export function createApp(options: AppOptions = {}) {
  const store = options.store ?? createInMemoryStore(defaultSeed);
  const now = options.now ?? (() => new Date("2026-07-06T06:00:00.000Z"));
  const memberService = new MemberPointsService(store, now);
  const earnRulesService = new EarnRulesService(store);

  const app = express();
  app.use(express.json());

  app.use("/api/member/points", requireAuth, createMemberPointsRoutes(memberService));
  app.use("/api/admin/points", requireAuth, createAdminEarnRulesRoutes(earnRulesService));

  return { app, store, memberService, earnRulesService };
}
