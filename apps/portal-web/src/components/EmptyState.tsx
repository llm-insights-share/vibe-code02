import { Link } from 'react-router-dom';
import { t } from '../shared/i18n';

type Props = { message: string; backHref?: string; backLabel?: string };

export function EmptyState({ message, backHref, backLabel }: Props) {
  return (
    <div data-testid="empty-state">
      <p>{message}</p>
      {backHref && backLabel && <Link to={backHref}>{backLabel}</Link>}
    </div>
  );
}
