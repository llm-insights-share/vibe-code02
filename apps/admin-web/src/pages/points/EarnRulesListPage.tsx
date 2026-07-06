import { Link, useNavigate } from 'react-router-dom';
import { EarnRulesTable } from '../../components/points/EarnRulesTable';
import { useEarnRulesList } from '../../hooks/useEarnRules';

export function EarnRulesListPage() {
  const navigate = useNavigate();
  const { items, error, loading, reload } = useEarnRulesList();

  if (loading) return <div aria-busy="true">加载中</div>;
  if (error) return <button type="button" onClick={reload}>重试</button>;

  return (
    <main>
      <h1>赚取规则</h1>
      <Link to="/admin/points/earn-rules/new">新建规则</Link>
      <EarnRulesTable items={items} onEdit={(id) => navigate(`/admin/points/earn-rules/${id}/edit`)} />
    </main>
  );
}
