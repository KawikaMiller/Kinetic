import type { Check, CheckStatus } from './model';

const MARK: Readonly<Record<CheckStatus, { mark: string; said: string; tone: string }>> = {
  met: { mark: '✓', said: 'Met', tone: 'ok' },
  look: { mark: '!', said: 'Worth a look', tone: 'orange' },
  waiting: { mark: '–', said: 'Not counted yet', tone: 'dim' },
};

export function CheckList({ checks }: { checks: readonly Check[] }) {
  return (
    <ul className="star-checks">
      {checks.map((c) => (
        <li key={c.id} className={`tone-${MARK[c.status].tone}`}>
          <span className="star-mark" role="img" aria-label={MARK[c.status].said}>{MARK[c.status].mark}</span>
          <span>
            <b>{c.label}</b>
            <span className="star-detail">{c.detail}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
