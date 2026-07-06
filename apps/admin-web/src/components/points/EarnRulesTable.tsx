import type { EarnRule } from '../../shared/api/pointsAdminClient';

type Props = { items: EarnRule[]; onEdit: (id: string) => void };

export function EarnRulesTable({ items, onEdit }: Props) {
  return (
    <table>
      <thead>
        <tr>
          <th>名称</th>
          <th>触发类型</th>
          <th>启用</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        {items.map((rule) => (
          <tr key={rule.ruleId} data-testid={`rule-row-${rule.ruleId}`}>
            <td>{rule.name}</td>
            <td>{rule.triggerType}</td>
            <td>{rule.enabled ? '是' : '否'}</td>
            <td>
              <button type="button" onClick={() => onEdit(rule.ruleId)}>
                编辑
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
