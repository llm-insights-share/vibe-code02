import { t } from '../../../shared/i18n';
import type { PointsSummary } from '../../../shared/api/pointsClient';

type Props = { summary: PointsSummary };

export function PointsAssetCard({ summary }: Props) {
  return (
    <section aria-label="points-assets" style={{ minHeight: 120 }}>
      <div data-testid="available-balance">
        <span>{t.points.overview.available}</span>
        <strong>{summary.availableBalance}</strong>
      </div>
      <div data-testid="frozen-balance">
        <span>{t.points.overview.frozen}</span>
        <strong>{summary.frozenBalance}</strong>
      </div>
      <div data-testid="expiring-balance">
        <span>{t.points.overview.expiring}</span>
        <strong>{summary.expiringWithin30Days}</strong>
      </div>
    </section>
  );
}
