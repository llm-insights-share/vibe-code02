import { useEffect, useState } from 'react';
import { ErrorRetry } from '../../../components/ErrorRetry';
import { EmptyState } from '../../../components/EmptyState';
import { LedgerFilters } from '../../../sections/member/points/LedgerFilters';
import { LedgerTable } from '../../../sections/member/points/LedgerTable';
import { LedgerEntryDetail } from '../../../sections/member/points/LedgerEntryDetail';
import { usePointsLedger } from '../../../hooks/usePointsLedger';
import { applyPageMeta, pageMeta } from '../../../shared/seo/pageMeta';
import { t } from '../../../shared/i18n';

export function LedgerPage() {
  const { items, error, loading, retry, typeFilter, applyTypeFilter, detail, detailError, openDetail } = usePointsLedger();
  const [pendingType, setPendingType] = useState('');

  useEffect(() => {
    applyPageMeta(pageMeta.ledger);
  }, []);

  if (error) return <ErrorRetry onRetry={retry} />;
  if (loading) return <div aria-busy="true">...</div>;

  return (
    <main>
      <LedgerFilters
        value={pendingType}
        onChange={setPendingType}
        onSubmit={() => applyTypeFilter(pendingType)}
      />
      {items.length === 0 ? (
        <EmptyState
          message={t.points.ledger.empty}
          backHref="/member/points"
          backLabel={t.points.ledger.backToOverview}
        />
      ) : (
        <LedgerTable items={items} onOpenDetail={openDetail} />
      )}
      <LedgerEntryDetail detail={detail} error={detailError} />
    </main>
  );
}
