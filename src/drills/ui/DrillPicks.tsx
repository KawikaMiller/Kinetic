import { Link } from 'react-router-dom';
import { DRILLS } from '../registry';
import type { DrillMeta } from '../types';
import { pickRandom } from '../worksheet';

interface Props {
  count: number;
  /** The drills picked earlier for this sitting. */
  picked: DrillMeta[];
  onPick: (ids: string[]) => void;
}

/** Draws the problems for a timed set, so the learner doesn't choose the comfortable ones. */
export function DrillPicks({ count, picked, onPick }: Props) {
  return (
    <div className="practice-picks">
      <span className="drill-label">The set</span>
      {picked.length > 0 && (
        <ol>
          {picked.map((d) => (
            <li key={d.id}>
              <Link to={`/practice/${d.id}`}>{d.title}</Link> <span className={`drill-diff diff-${d.difficulty}`}>{d.difficulty}</span>
            </li>
          ))}
        </ol>
      )}
      <button type="button" className="btn btn-ghost" onClick={() => onPick(pickRandom(DRILLS, count).map((d) => d.id))}>
        {picked.length > 0 ? 'Pick again' : `Pick ${count} drills`}
      </button>
      <p className="drill-hint">The timer and your notes stay here while you solve: come back through Practice in the top bar.</p>
    </div>
  );
}
