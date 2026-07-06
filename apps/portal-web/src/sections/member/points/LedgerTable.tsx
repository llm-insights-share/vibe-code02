import type { LedgerItem } from '../../../shared/api/pointsClient';
import { t } from '../../../shared/i18n';

type Props = {
  items: LedgerItem[];
  onOpenDetail: (id: string) => void;
};

export function LedgerTable({ items, onOpenDetail }: Props) {
  return (
    <table>
      <tbody>
        {items.map((row) => (
          <tr key={row.ledgerEntryId} data-testid={`ledger-row-${row.ledgerEntryId}`}>
            <td>{row.type}</td>
            <td>{row.delta}</td>
            <td>{row.balanceAfter}</td>
            <td>{row.summary}</td>
            <td>{row.occurredAt}</td>
            <td>
              <button type="button" aria-label={`${t.points.ledger.detail} ${row.ledgerEntryId}`} onClick={() => onOpenDetail(row.ledgerEntryId)}>
                {t.points.ledger.detail}
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
