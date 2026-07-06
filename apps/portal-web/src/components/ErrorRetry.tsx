import { t } from '../shared/i18n';

type Props = { onRetry: () => void };

export function ErrorRetry({ onRetry }: Props) {
  return (
    <div role="alert">
      <button type="button" onClick={onRetry} aria-label={t.points.error.retry}>
        {t.points.error.retry}
      </button>
    </div>
  );
}
