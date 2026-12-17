import { lazy, Suspense, useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BUILT_TOPICS } from './core/lessons';
import { useProgress } from './core/progress';
import { useDrillProgress } from './drills/progress';
import { DRILLS } from './drills/registry';
import { Home } from './pages/Home';
import { LessonPage } from './pages/LessonPage';

// The practice pages pull in the code editor, so they load only when visited.
const PracticePage = lazy(() => import('./pages/PracticePage').then((m) => ({ default: m.PracticePage })));
const DrillPage = lazy(() => import('./pages/DrillPage').then((m) => ({ default: m.DrillPage })));

// Dev-only component showcase (#/dev/kit). The constant condition drops it from production builds.
const DevKit = import.meta.env.DEV ? lazy(() => import('./pages/DevKit').then((m) => ({ default: m.DevKit }))) : null;

export default function App() {
  const { pathname } = useLocation();
  const { done } = useProgress();
  const learned = BUILT_TOPICS.filter((t) => done.includes(t.id)).length;
  const { records } = useDrillProgress();
  const drillsSolved = DRILLS.filter((d) => records[d.id]?.solved).length;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          Kinetic
        </Link>
        <div className="topbar-end">
          <Link to="/practice" className="topbar-link" aria-current={pathname.startsWith('/practice') ? 'page' : undefined}>
            Practice
            <span className="topbar-count" title="Drills solved">
              {drillsSolved}/{DRILLS.length}
            </span>
          </Link>
          <span className="progress-pill" title="Lessons learned">
            <span className="progress-ring" style={{ ['--p' as string]: BUILT_TOPICS.length ? learned / BUILT_TOPICS.length : 0 }} />
            {learned}/{BUILT_TOPICS.length} learned
          </span>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/lesson/:id" element={<LessonPage />} />
        <Route
          path="/practice"
          element={
            <Suspense fallback={null}>
              <PracticePage />
            </Suspense>
          }
        />
        <Route
          path="/practice/:id"
          element={
            <Suspense fallback={null}>
              <DrillPage />
            </Suspense>
          }
        />
        {DevKit && (
          <Route
            path="/dev/kit"
            element={
              <Suspense fallback={null}>
                <DevKit />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
