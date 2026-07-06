type Props = {
  initial?: { name?: string; triggerType?: string; accrualRate?: number; rewardPoints?: number; enabled?: boolean };
  onSubmit: (body: Record<string, unknown>) => void;
  submitting?: boolean;
};

export function EarnRuleForm({ initial, onSubmit, submitting }: Props) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const body: Record<string, unknown> = {
          name: fd.get('name'),
          triggerType: fd.get('triggerType') || 'ORDER_PAID',
          effectiveFrom: '2026-07-01T00:00:00Z',
          enabled: fd.get('enabled') === 'on',
        };
        const rate = fd.get('accrualRate');
        const points = fd.get('rewardPoints');
        if (rate) body.accrualRate = Number(rate);
        if (points) body.rewardPoints = Number(points);
        onSubmit(body);
      }}
    >
      <label htmlFor="name">规则名称</label>
      <input id="name" name="name" defaultValue={initial?.name ?? ''} required />
      <label htmlFor="triggerType">触发类型</label>
      <input id="triggerType" name="triggerType" defaultValue={initial?.triggerType ?? 'ORDER_PAID'} readOnly />
      <label htmlFor="accrualRate">倍率</label>
      <input id="accrualRate" name="accrualRate" type="number" step="0.1" defaultValue={initial?.accrualRate ?? ''} />
      <label htmlFor="enabled">启用</label>
      <input id="enabled" name="enabled" type="checkbox" defaultChecked={initial?.enabled ?? true} />
      <button type="submit" disabled={submitting}>
        保存
      </button>
    </form>
  );
}
