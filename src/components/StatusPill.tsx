import type { PageState } from '../App';

interface StatusPillProps {
  state: PageState;
}

export function StatusPill({ state }: StatusPillProps) {
  const live = state === 'live';
  return (
    <p className={live ? 'status-pill status-pill--live' : 'status-pill'}>
      {live ? 'Disponível no Google Play' : 'Em breve no Google Play'}
    </p>
  );
}
