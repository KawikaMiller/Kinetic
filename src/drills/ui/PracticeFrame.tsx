import { Link } from 'react-router-dom';
import { usePageHeading } from '../../components/usePageHeading';
import { findTopic } from '../../core/curriculum';
import { neighbours, phaseOf } from '../registry';
import type { Difficulty } from '../types';

interface HeadProps {
  meta: { id: string; lessonId: string; title: string; difficulty: Difficulty };
  /** A short success mark such as "✓ Solved", or null. */
  badge: string | null;
}

/** Breadcrumbs, title and "watch first" link shared by every practice page. */
export function PracticeHead({ meta, badge }: HeadProps) {
  const heading = usePageHeading(meta.title);
  const lesson = findTopic(meta.lessonId);
  const phase = phaseOf(meta.id);
  return (
    <>
      <nav className="crumbs">
        <Link to="/practice">Practice</Link>
        {phase && (
          <>
            <span>/</span>
            <span>
              Phase {phase.n} · {phase.name}
            </span>
          </>
        )}
      </nav>
      <header className="drill-head">
        <h1 ref={heading} tabIndex={-1}>
          {meta.title}
        </h1>
        <span className={`drill-diff diff-${meta.difficulty}`}>{meta.difficulty}</span>
        {badge && <span className="done-badge">{badge}</span>}
        {lesson && (
          <p>
            Watch first: <Link to={`/lesson/${lesson.id}`}>{lesson.title}</Link>
          </p>
        )}
      </header>
    </>
  );
}

/** Previous page, the roadmap, next page. */
export function PracticeFoot({ id }: { id: string }) {
  const { prev, next } = neighbours(id);
  return (
    <footer className="lesson-foot">
      {prev ? (
        <Link className="foot-link" to={`/practice/${prev.id}`}>
          ← {prev.title}
        </Link>
      ) : (
        <span />
      )}
      <Link className="foot-link" to="/practice">
        All practice
      </Link>
      {next ? (
        <Link className="foot-link" to={`/practice/${next.id}`}>
          {next.title} →
        </Link>
      ) : (
        <span />
      )}
    </footer>
  );
}
