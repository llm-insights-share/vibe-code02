import { t } from '../../../shared/i18n';

type Props = { status: 'frozen' | 'banned' };

export function PointsStatusBanner({ status }: Props) {
  const message = status === 'frozen' ? t.points.status.frozen : t.points.status.banned;
  return <div role="status">{message}</div>;
}
