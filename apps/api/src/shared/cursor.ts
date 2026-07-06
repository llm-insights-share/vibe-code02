export interface LedgerCursor {
  occurredAt: string;
  ledgerEntryId: string;
}

export function encodeCursor(cursor: LedgerCursor): string {
  return Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
}

export function decodeCursor(raw: string | undefined): LedgerCursor | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as LedgerCursor;
    if (!parsed.occurredAt || !parsed.ledgerEntryId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export interface RuleCursor {
  ruleId: string;
}

export function encodeRuleCursor(cursor: RuleCursor): string {
  return Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
}

export function decodeRuleCursor(raw: string | undefined): RuleCursor | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as RuleCursor;
    if (!parsed.ruleId) return null;
    return parsed;
  } catch {
    return null;
  }
}
