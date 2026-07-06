import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { ErrorRetry } from '../../../components/ErrorRetry';
import { PointsAssetCard } from '../../../sections/member/points/PointsAssetCard';
import { PointsStatusBanner } from '../../../sections/member/points/PointsStatusBanner';
import { OverviewSkeleton } from '../../../sections/member/points/OverviewSkeleton';
import { usePointsSummary } from '../../../hooks/usePointsSummary';
import { applyPageMeta, pageMeta } from '../../../shared/seo/pageMeta';
import { t } from '../../../shared/i18n';

export function OverviewPage() {
  const { data, error, loading, retry } = usePointsSummary();

  useEffect(() => {
    applyPageMeta(pageMeta.overview);
  }, []);

  if (loading && !data) return <OverviewSkeleton />;
  if (error) return <ErrorRetry onRetry={retry} />;

  return (
    <main>
      {data?.accountStatus && <PointsStatusBanner status={data.accountStatus} />}
      {data && <PointsAssetCard summary={data} />}
      <Link to="/member/points/ledger">{t.points.overview.ledgerLink}</Link>
    </main>
  );
}
