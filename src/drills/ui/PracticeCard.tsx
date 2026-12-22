import { Link } from 'react-router-dom';
import { useDrillProgress, useWriteUps, writeUpStatus } from '../progress';
import { drillsForLesson, writeUpsForLesson } from '../registry';

/** The lesson page's "Practice by hand" panel: the drills and write-ups that exercise this lesson's idea. Nothing when there are none. */
export function PracticeCard({ lessonId }: { lessonId: string }) {
  const { records } = useDrillProgress();
  const { writeUps } = useWriteUps();
  const drills = drillsForLesson(lessonId).map((d) => {
    const r = records[d.id];
    return { id: d.id, title: d.title, done: !!r?.solved, status: r?.solved ? '✓ solved' : r ? 'in progress' : d.difficulty };
  });
  const written = writeUpsForLesson(lessonId).map((w) => {
    const state = writeUpStatus(writeUps[w.id]);
    return { id: w.id, title: w.title, done: state === 'done', status: state === 'done' ? '✓ done' : state === 'started' ? 'in progress' : 'write-up' };
  });
  const items = [...drills, ...written];
  if (items.length === 0) return null;
  return (
    <section className="panel practice-card">
      <h3>
        <span className="panel-icon">⌨</span>
        Practice by hand
      </h3>
      <p className="practice-card-lead">{drills.length > 0 ? 'Now write it yourself, in the browser or in VS Code.' : 'Now put it in your own words.'}</p>
      <ul className="practice-card-list">
        {items.map((item) => (
          <li key={item.id}>
            <Link to={`/practice/${item.id}`}>{item.title}</Link>
            <span className={`practice-card-status ${item.done ? 'is-solved' : ''}`}>{item.status}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
