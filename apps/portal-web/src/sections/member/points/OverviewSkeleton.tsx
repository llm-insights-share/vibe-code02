import { t } from '../../../shared/i18n';

export function OverviewSkeleton() {
  return (
    <div data-testid="overview-skeleton" style={{ minHeight: 120 }} aria-busy="true">
      {t.points.overview.skeleton}
    </div>
  );
}
