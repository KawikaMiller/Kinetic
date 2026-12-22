import { Link } from 'react-router-dom';
import { drillCode, useSavedCode } from '../progress';
import { DRILLS } from '../registry';
import type { DrillMeta } from '../types';
import { pickSet } from '../worksheet';

interface Props {
  count: number;
  /** The drills picked earlier for this sitting. */
  picked: DrillMeta[];
  onPick: (ids: string[]) => void;
  /** True once the sitting has a running clock or notes, so re-drawing asks first. */
  started: boolean;
}

/** Draws the problems for a timed set, so the learner doesn't choose the comfortable ones. */
export function DrillPicks({ count, picked, onPick, started }: Props) {
  const saved = useSavedCode();
  const draw = () => {
    if (picked.length > 0 && started && !window.confirm('Draw a new set? These picks are replaced; your notes and the timer stay.')) return;
    onPick(pickSet(DRILLS, count).map((d) => d.id));
  };
  const startFresh = (d: DrillMeta) => {
    if (window.confirm(`Delete your saved code for ${d.title}, so it opens with the starter? This cannot be undone.`)) drillCode.clear(d.id);
  };
  return (
    <div className="practice-picks">
      <span className="drill-label">The set</span>
      {picked.length > 0 && (
        <ol>
          {picked.map((d) => (
            <li key={d.id}>
              <Link to={`/practice/${d.id}`}>{d.title}</Link> <span className={`drill-diff diff-${d.difficulty}`}>{d.difficulty}</span>
              {saved[d.id] !== undefined && (
                <button type="button" className="btn btn-ghost practice-fresh" onClick={() => startFresh(d)}>
                  Clear saved code<span className="sr-only"> for {d.title}</span>
                </button>
              )}
            </li>
          ))}
        </ol>
      )}
      <button type="button" className="btn btn-ghost" onClick={draw}>
        {picked.length > 0 ? 'Pick again' : `Pick ${count} drills`}
      </button>
      <p className="drill-hint">The timer and your notes stay here while you solve: come back through Practice in the top bar.</p>
    </div>
  );
}
