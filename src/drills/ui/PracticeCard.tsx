import { Link } from 'react-router-dom';
import { useDrillProgress } from '../progress';
import { drillsForLesson } from '../registry';

/** The lesson page's "Practice by hand" panel: the drills that exercise this lesson's idea. Nothing when there are none. */
export function PracticeCard({ lessonId }: { lessonId: string }) {
  const { records } = useDrillProgress();
  const drills = drillsForLesson(lessonId);
  if (drills.length === 0) return null;
  return (
    <section className="panel practice-card">
      <h3>
        <span className="panel-icon">⌨</span>
        Practice by hand
      </h3>
      <p className="practice-card-lead">Now write it yourself, in the browser or in VS Code.</p>
      <ul className="practice-card-list">
        {drills.map((d) => {
          const r = records[d.id];
          return (
            <li key={d.id}>
              <Link to={`/practice/${d.id}`}>{d.title}</Link>
              <span className={`practice-card-status ${r?.solved ? 'is-solved' : ''}`}>{r?.solved ? '✓ solved' : r ? 'in progress' : d.difficulty}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
