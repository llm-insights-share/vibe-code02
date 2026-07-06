import { useCallback, useEffect, useState } from 'react';
import { createEarnRule, listEarnRules, updateEarnRule, type EarnRule } from '../shared/api/pointsAdminClient';

export function useEarnRulesList() {
  const [items, setItems] = useState<EarnRule[]>([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await listEarnRules();
      setItems(res.items);
    } catch {
      setError(true);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { items, error, loading, reload: load };
}

export function useEarnRuleForm(ruleId?: string) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitCreate = async (body: Record<string, unknown>) => {
    setSubmitting(true);
    setError(null);
    try {
      return await createEarnRule(body);
    } catch {
      setError('create-failed');
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  const submitUpdate = async (body: Record<string, unknown>) => {
    if (!ruleId) return null;
    setSubmitting(true);
    setError(null);
    try {
      return await updateEarnRule(ruleId, body);
    } catch {
      setError('update-failed');
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  return { submitting, error, submitCreate, submitUpdate };
}
