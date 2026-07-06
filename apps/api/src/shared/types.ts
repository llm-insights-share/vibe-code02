export type AccountStatus = "active" | "frozen" | "banned";
export type LedgerType = "EARN" | "SPEND" | "EXPIRE" | "ADJUST" | "FREEZE" | "UNFREEZE";

export interface PointsAccount {
  memberId: string;
  availableBalance: number;
  frozenBalance: number;
  accountStatus: AccountStatus;
  updatedAt: string;
}

export interface LedgerEntry {
  ledgerEntryId: string;
  memberId: string;
  type: LedgerType;
  delta: number;
  balanceAfter: number;
  summary: string;
  occurredAt: string;
  relatedOrderId: string | null;
  ruleSnapshotId: string | null;
  createdAt: string;
}

export interface BalanceLot {
  lotId: string;
  memberId: string;
  remainingAmount: number;
  expiresAt: string;
  sourceLedgerEntryId: string;
  createdAt: string;
}

export interface EarnRule {
  ruleId: string;
  name: string;
  triggerType: string;
  rewardPoints: number | null;
  accrualRate: number | null;
  effectiveFrom: string;
  effectiveTo: string | null;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthContext {
  sub: string;
  roles: string[];
  isAdmin: boolean;
}
