import { useState, type ReactNode } from 'react';
import { StageFrame } from '../../components/StageFrame';
import { Segmented } from '../../components/ui';
import { CHEAT_ROWS, FILTERS, type Result } from './cheatsheet';

const RESULT_LABEL: Record<Result, string> = { copy: 'copy', view: 'view', lazy: 'lazy' };
const INTRO = (
  <>
    Which slicing expressions copy and which look at what is already there. <span className="hl bad">Copy</span> costs time and
    memory now; <span className="hl ok">view</span> shares cells; <span className="hl info">lazy</span> does the work when you
    enumerate it.
  </>
);

export function CheatSheetScene({ picker }: { picker: ReactNode }) {
  const [filter, setFilter] = useState<'all' | Result>('all');
  const rows = CHEAT_ROWS.filter((r) => filter === 'all' || r.result === filter);
  return (
    <StageFrame
      height={300}
      intro={INTRO}
      controls={[picker, <Segmented key="filter" label="Show" value={filter} onChange={setFilter} options={FILTERS} />]}
    >
      <div className="sv-cheat stage-pad">
        <table className="data-table sv-cheat-table">
          <thead>
            <tr>
              <th>Expression</th>
              <th>You get</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.language}:${row.code}`}>
                <td>
                  <span className="sv-lang">{row.language}</span> <code>{row.code}</code>
                </td>
                <td>
                  <span className={`sv-result is-${row.result}`}>{RESULT_LABEL[row.result]}</span> {row.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </StageFrame>
  );
}
