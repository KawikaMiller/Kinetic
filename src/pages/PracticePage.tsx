import { Link } from 'react-router-dom';
import { usePageHeading } from '../components/usePageHeading';
import { findTopic } from '../core/curriculum';
import { useDrillProgress, useWriteUps, writeUpStatus } from '../drills/progress';
import { DRILLS, WRITE_UPS, findWriteUp, isBuilt } from '../drills/registry';
import { PHASES, ROADMAP_ITEMS, type RoadmapItem } from '../drills/roadmap';
import '../drills/ui/practice.css';

type Status = 'solved' | 'attempted' | 'todo' | 'planned';
const STATUS_LABEL: Record<Status, string> = { solved: 'Solved', attempted: 'In progress', todo: 'Not started', planned: 'Planned' };
const STATUS_ICON: Record<Status, string> = { solved: '✓', attempted: '◐', todo: '○', planned: '·' };
const WRITE_UP_STATUS = { done: 'solved', started: 'attempted', todo: 'todo' } as const;
const KIND_LABEL = { build: 'build', 'write-up': 'write-up' } as const;

export function PracticePage() {
  const heading = usePageHeading('Practice');
  const { records } = useDrillProgress();
  const { writeUps } = useWriteUps();
  const solved = DRILLS.filter((d) => records[d.id]?.solved).length;
  const written = WRITE_UPS.filter((w) => writeUps[w.id]?.done).length;
  const planned = ROADMAP_ITEMS.filter((i) => !isBuilt(i.id)).length;

  const statusOf = (item: RoadmapItem): Status => {
    if (!isBuilt(item.id)) return 'planned';
    if (findWriteUp(item.id)) return WRITE_UP_STATUS[writeUpStatus(writeUps[item.id])];
    const r = records[item.id];
    return r?.solved ? 'solved' : r ? 'attempted' : 'todo';
  };

  return (
    <div className="practice">
      <header className="practice-head">
        <p className="eyebrow">Hands-on</p>
        <h1 ref={heading} tabIndex={-1}>
          Practice by hand
        </h1>
        <p>
          Watching is not the same as writing. Each drill pairs with the lesson that teaches its idea: watch the lesson, then solve the drill here in the browser, or in VS Code with the C# twin
          in <code>practice/</code>. Write-ups are answered in your own words. Work in order, each phase building on the one before.
        </p>
        <p className="practice-count">
          {solved}/{DRILLS.length} drills solved · {written}/{WRITE_UPS.length} write-ups done
          {planned > 0 && ` · ${planned} more planned`}
        </p>
      </header>

      {PHASES.map((phase) => (
        <section key={phase.n} className="practice-phase" aria-labelledby={`phase-${phase.n}`}>
          <h2 id={`phase-${phase.n}`}>
            <span className="practice-phase-n">{phase.n}</span> {phase.name}
          </h2>
          <p className="practice-blurb">{phase.blurb}</p>
          <ol className="practice-items">
            {phase.items.map((item) => {
              const status = statusOf(item);
              const lesson = findTopic(item.lessonId);
              const label = status === 'solved' && item.kind === 'write-up' ? 'Done' : STATUS_LABEL[status];
              return (
                <li key={item.id} className={`practice-item is-${status}`}>
                  <span className="practice-status" title={label} aria-label={label}>
                    {STATUS_ICON[status]}
                  </span>
                  {status === 'planned' ? <span className="practice-title">{item.title}</span> : <Link className="practice-title" to={`/practice/${item.id}`}>{item.title}</Link>}
                  {item.kind && item.kind !== 'drill' && <span className="practice-kind">{KIND_LABEL[item.kind]}</span>}
                  {lesson && (
                    <Link className="practice-lesson" to={`/lesson/${lesson.id}`}>
                      {lesson.title}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
