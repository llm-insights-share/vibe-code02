import { t } from '../../../shared/i18n';

type Props = {
  value: string;
  onChange: (type: string) => void;
  onSubmit: () => void;
};

export function LedgerFilters({ value, onChange, onSubmit }: Props) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <label htmlFor="ledger-type">{t.points.ledger.filterType}</label>
      <select id="ledger-type" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">全部</option>
        <option value="EARN">EARN</option>
        <option value="SPEND">SPEND</option>
      </select>
      <button type="submit">{t.points.ledger.filterSubmit}</button>
    </form>
  );
}
