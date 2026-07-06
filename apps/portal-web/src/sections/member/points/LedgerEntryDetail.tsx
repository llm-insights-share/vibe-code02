import { t } from '../../../shared/i18n';
import type { LedgerDetail } from '../../../shared/api/pointsClient';

type Props = {
  detail: LedgerDetail | null;
  error: string | null;
};

export function LedgerEntryDetail({ detail, error }: Props) {
  if (error === 'not-found') {
    return <div role="alert">{t.points.ledger.notFound}</div>;
  }
  if (!detail) return null;
  return (
    <div data-testid="ledger-detail-panel">
      {detail.relatedOrderId && (
        <p>
          {t.points.ledger.relatedOrder}: {detail.relatedOrderId}
        </p>
      )}
    </div>
  );
}
