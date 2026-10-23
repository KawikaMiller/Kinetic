import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { FAMILIES, TOPICS } from '../../core/curriculum';
import { isBuilt } from '../../core/lessons';
import { ALL, sameFilter, tracksInFamily, type TopicFilter } from '../../core/topicFilter';
import type { Track, TrackId } from '../../core/types';

/** Built / total topics per track, across every tier on the page. */
function trackCounts(): Record<TrackId, { built: number; total: number }> {
  const counts = {} as Record<TrackId, { built: number; total: number }>;
  for (const t of TOPICS) {
    const c = (counts[t.track] ??= { built: 0, total: 0 });
    c.total++;
    if (isBuilt(t.id)) c.built++;
  }
  return counts;
}

const COUNTS = trackCounts();

/** Height of the sticky top bar: the compact strip pins just below it. */
const TOPBAR_PX = 61;

/**
 * True once the element has scrolled up past the top bar (so the compact strip should take over). A scroll check,
 * not an IntersectionObserver: that one stays silent when a jump (Home key) goes from above the screen to below it.
 */
function useScrolledPast(ref: RefObject<HTMLElement | null>): boolean {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const update = () => {
      const el = ref.current;
      if (el) setPast(el.getBoundingClientRect().bottom < TOPBAR_PX);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ref]);
  return past;
}

/**
 * Track chips grouped by family. "All", a family label, or a single track can be
 * selected. Tracks with no topics yet stay visible (dimmed) so the roadmap is honest.
 * Scrolling past the full panel pins a one-row version of it, so filtering never costs much of the screen.
 */
export function TrackFilter({ value, onChange }: { value: TopicFilter; onChange: (f: TopicFilter) => void }) {
  const fullRef = useRef<HTMLElement>(null);
  const pinned = useScrolledPast(fullRef);

  const chip = (filter: TopicFilter) => ({
    type: 'button' as const,
    'aria-pressed': sameFilter(value, filter),
    onClick: () => onChange(filter),
  });

  const trackChip = (track: Track, compact: boolean) => {
    const { built, total } = COUNTS[track.id] ?? { built: 0, total: 0 };
    return (
      <button
        key={track.id}
        className={`tf-chip ${total ? '' : 'is-empty'}`}
        style={{ '--c': track.color } as CSSProperties}
        title={`${track.name}: ${built} of ${total} topics built`}
        {...chip({ kind: 'track', id: track.id })}
      >
        <i>{track.glyph}</i> {track.short}
        {!compact && (
          <span className="tf-count">
            {built}/{total}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      <nav ref={fullRef} className="track-filter" aria-label="Filter lessons by track">
        <div className="tf-scroll">
          <button className="tf-chip tf-all" {...chip(ALL)}>
            All tracks
          </button>
          {FAMILIES.map((family) => (
            <div key={family.id} className="tf-family" role="group" aria-label={family.name}>
              <button className="tf-family-label" {...chip({ kind: 'family', id: family.id })}>
                {family.name}
              </button>
              <div className="tf-tracks">{tracksInFamily(family.id).map((track) => trackChip(track, false))}</div>
            </div>
          ))}
        </div>
      </nav>
      {pinned && (
        <div className="tf-pin-slot">
          <nav className="tf-pin" aria-label="Filter lessons by track (compact)">
            <button className="tf-chip tf-all" {...chip(ALL)}>
              All
            </button>
            {FAMILIES.flatMap((family) => tracksInFamily(family.id)).map((track) => trackChip(track, true))}
          </nav>
        </div>
      )}
    </>
  );
}
