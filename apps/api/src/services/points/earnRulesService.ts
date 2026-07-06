import { decodeRuleCursor, encodeRuleCursor } from "../../shared/cursor.js";
import type { EarnRule } from "../../shared/types.js";
import type { PointsStore } from "../../repositories/points/store.js";

export interface CreateEarnRuleInput {
  name?: string;
  triggerType?: string;
  rewardPoints?: number;
  accrualRate?: number;
  effectiveFrom?: string;
  effectiveTo?: string | null;
  enabled?: boolean;
}

export interface UpdateEarnRuleInput {
  enabled?: boolean;
  name?: string;
  rewardPoints?: number;
  accrualRate?: number;
  effectiveFrom?: string;
  effectiveTo?: string | null;
}

function toResponse(rule: EarnRule) {
  return {
    ruleId: rule.ruleId,
    name: rule.name,
    triggerType: rule.triggerType,
    rewardPoints: rule.rewardPoints,
    accrualRate: rule.accrualRate,
    effectiveFrom: rule.effectiveFrom,
    effectiveTo: rule.effectiveTo,
    enabled: rule.enabled,
    createdAt: rule.createdAt,
    updatedAt: rule.updatedAt
  };
}

function validateRewardFields(rewardPoints?: number, accrualRate?: number) {
  const hasReward = rewardPoints !== undefined && rewardPoints !== null;
  const hasRate = accrualRate !== undefined && accrualRate !== null;
  if (!hasReward && !hasRate) {
    return { status: 400, detail: "Either rewardPoints or accrualRate is required" } as const;
  }
  if (hasReward && hasRate) {
    return { status: 400, detail: "rewardPoints and accrualRate are mutually exclusive" } as const;
  }
  if (hasReward && rewardPoints! <= 0) {
    return { status: 400, detail: "rewardPoints must be greater than 0" } as const;
  }
  if (hasRate && accrualRate! <= 0) {
    return { status: 400, detail: "accrualRate must be greater than 0" } as const;
  }
  return null;
}

export class EarnRulesService {
  constructor(private readonly store: PointsStore) {}

  list(query: Record<string, string | undefined>) {
    const limitRaw = query.limit ? Number(query.limit) : 50;
    if (!Number.isInteger(limitRaw) || limitRaw < 1 || limitRaw > 200) {
      return { error: { status: 400, detail: "limit must be between 1 and 200" } } as const;
    }
    const cursor = decodeRuleCursor(query.cursor);
    const { items, hasMore } = this.store.listEarnRules(cursor, limitRaw);
    const nextCursor = hasMore && items.length > 0 ? encodeRuleCursor({ ruleId: items[items.length - 1].ruleId }) : null;
    return {
      items: items.map((r) => ({
        ruleId: r.ruleId,
        name: r.name,
        triggerType: r.triggerType,
        enabled: r.enabled,
        effectiveFrom: r.effectiveFrom,
        effectiveTo: r.effectiveTo
      })),
      nextCursor
    };
  }

  create(input: CreateEarnRuleInput) {
    const rewardError = validateRewardFields(input.rewardPoints, input.accrualRate);
    if (rewardError) return { error: rewardError } as const;

    if (!input.name || !input.triggerType || !input.effectiveFrom || input.enabled === undefined) {
      return { error: { status: 400, detail: "Missing required fields" } } as const;
    }

    const rule = this.store.createEarnRule({
      name: input.name,
      triggerType: input.triggerType,
      rewardPoints: input.rewardPoints ?? null,
      accrualRate: input.accrualRate ?? null,
      effectiveFrom: input.effectiveFrom,
      effectiveTo: input.effectiveTo ?? null,
      enabled: input.enabled
    });

    return { rule: toResponse(rule) };
  }

  update(ruleId: string, input: UpdateEarnRuleInput) {
    const existing = this.store.getEarnRule(ruleId);
    if (!existing) {
      return { error: { status: 404, detail: "Earn rule not found" } } as const;
    }

    if (input.rewardPoints !== undefined && input.rewardPoints <= 0) {
      return { error: { status: 400, detail: "rewardPoints must be greater than 0" } } as const;
    }
    if (input.accrualRate !== undefined && input.accrualRate <= 0) {
      return { error: { status: 400, detail: "accrualRate must be greater than 0" } } as const;
    }

    const updated = this.store.updateEarnRule(ruleId, {
      ...input,
      rewardPoints: input.rewardPoints !== undefined ? input.rewardPoints : existing.rewardPoints,
      accrualRate: input.accrualRate !== undefined ? input.accrualRate : existing.accrualRate
    });

    return { rule: toResponse(updated!) };
  }
}
