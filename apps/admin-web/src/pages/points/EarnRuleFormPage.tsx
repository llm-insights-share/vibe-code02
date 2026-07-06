import { useNavigate, useParams } from 'react-router-dom';
import { EarnRuleForm } from '../../components/points/EarnRuleForm';
import { useEarnRuleForm } from '../../hooks/useEarnRules';

export function EarnRuleFormPage() {
  const { ruleId } = useParams();
  const navigate = useNavigate();
  const { submitting, submitCreate, submitUpdate } = useEarnRuleForm(ruleId);

  const handleSubmit = async (body: Record<string, unknown>) => {
    const result = ruleId ? await submitUpdate(body) : await submitCreate(body);
    if (result) navigate('/admin/points/earn-rules');
  };

  return (
    <main>
      <h1>{ruleId ? '编辑规则' : '新建规则'}</h1>
      <EarnRuleForm onSubmit={handleSubmit} submitting={submitting} />
    </main>
  );
}
