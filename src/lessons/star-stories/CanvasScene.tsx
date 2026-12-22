import { useState, type ReactNode } from 'react';
import { Box, SectionTitle } from '../../components/Panel';
import { StageFrame } from '../../components/StageFrame';
import { Button, Hint, Legend, Segmented, Stat, Stats, TextArea } from '../../components/ui';
import { useIntroCaption } from '../../core/caption';
import { plural } from '../../core/format';
import { createPersistedStore, usePersistedStore, useSaveFailed } from '../../core/storage';
import { CheckList } from './CheckList';
import { PART_LEGEND } from './legend';
import { PartsBar } from './PartsBar';
import {
  EMPTY_STORY, MAX_PART_CHARS, PARTS, TARGET_WORDS, checkStory, clearDraft, countParts, isBlank, isStory, limitNotice, metCount,
  restoreDraft, sharePercent, spokenSeconds, totalWords, type CheckId, type Drafts, type PartId, type Story,
} from './model';
import { EXAMPLES, THEMES, exampleById, type ExampleId } from './stories';

const draftStore = createPersistedStore<Story>('star-draft', EMPTY_STORY, isStory);
const clearedStore = createPersistedStore<Story>('star-cleared', EMPTY_STORY, isStory);

/** Writes both halves of a clear or restore. The kept copy goes first, so a failed write can't lose it. */
const saveDrafts = ({ draft, cleared }: Drafts) => {
  clearedStore.set(cleared);
  draftStore.set(draft);
};

type Source = 'mine' | 'weak' | 'strong';
/** The checks that are about one field. */
const FIELD_CHECKS: Readonly<Record<PartId, readonly CheckId[]>> = { s: ['setup'], t: [], a: ['action', 'voice'], r: ['number'] };

const SOURCES: { value: Source; label: string }[] = [
  { value: 'mine', label: 'My draft' },
  { value: 'weak', label: 'Weak example' },
  { value: 'strong', label: 'Strong example' },
];

export function CanvasScene({ picker }: { picker: ReactNode }) {
  const draft = usePersistedStore(draftStore);
  const cleared = usePersistedStore(clearedStore);
  const draftFailed = useSaveFailed(draftStore);
  const clearedFailed = useSaveFailed(clearedStore);
  const [source, setSource] = useState<Source>('mine');
  const [exampleId, setExampleId] = useState<ExampleId>('deploy');
  const mine = source === 'mine';
  const story = mine ? draft : exampleById(exampleId)[source];
  const counts = countParts(story);
  const total = totalWords(counts);
  const checks = checkStory(story);
  const countable = checks.filter((c) => c.status !== 'waiting').length;

  useIntroCaption(
    mine
      ? <>Write one real story of yours, part by part. The checks update as you type. They only count words, and your draft stays in this browser.</>
      : <>A read-only invented example, run through the same checks. Switch back to "My draft" to write.</>,
    source,
  );

  const edit = (id: PartId, text: string) => draftStore.update((d) => ({ ...d, [id]: text }));

  return (
    <StageFrame
      height={420}
      stats={
        <Stats>
          <Stat
            label="Words"
            value={total}
            sub={[`about ${plural(spokenSeconds(total), 'second')} spoken`, `rule of thumb: ${TARGET_WORDS.min} to ${TARGET_WORDS.max} words`]}
          />
          <Stat label="Checks met" value={`${metCount(checks)}/${checks.length}`} sub={`${countable} counted so far`} />
        </Stats>
      }
      legend={<Legend items={PART_LEGEND} />}
      controls={[
        <>{picker}</>,
        <>
          <Segmented label="Show" options={SOURCES} value={source} onChange={setSource} />
          {!mine && <Segmented label="Example" options={EXAMPLES.map((e) => ({ value: e.id, label: e.label }))} value={exampleId} onChange={setExampleId} />}
          {/* Both stay mounted, so keyboard focus never drops when one switches off. */}
          {mine && (
            <>
              <Button softDisabled={isBlank(draft)} onClick={() => saveDrafts(clearDraft({ draft, cleared }))}>Clear my draft</Button>
              <Button softDisabled={isBlank(cleared)} onClick={() => saveDrafts(restoreDraft({ draft, cleared }))}>
                {isBlank(draft) || isBlank(cleared) ? 'Bring back cleared draft' : 'Swap with cleared draft'}
              </Button>
            </>
          )}
        </>,
      ]}
    >
      <div className="star-stage stage-pad">
        <PartsBar counts={counts} max={total} label="Share of words" />
        <div className="star-canvas">
          <div className="star-fields">
            {PARTS.map((part) => (
              <div key={part.id} className={`star-field tone-${part.tone}`}>
                <div className="star-field-head">
                  <SectionTitle>{part.name}</SectionTitle>
                  <span className="star-field-count">{plural(counts[part.id], 'word')} · {sharePercent(counts, part.id)}%</span>
                </div>
                {mine ? (
                  <TextArea
                    ariaLabel={`${part.name}: ${part.asks}`}
                    value={story[part.id]}
                    onChange={(text) => edit(part.id, text)}
                    maxLength={MAX_PART_CHARS}
                    ariaDescribedBy={limitNotice(story[part.id].length) ? `star-limit-${part.id}` : undefined}
                    rows={part.id === 'a' ? 6 : 3}
                    mono={false}
                    placeholder={part.asks}
                  />
                ) : (
                  <blockquote className="star-line">{story[part.id]}</blockquote>
                )}
                {mine && limitNotice(story[part.id].length) && (
                  <Hint tone="bad" block id={`star-limit-${part.id}`}>{limitNotice(story[part.id].length)}</Hint>
                )}
                {/* One-column screens put the checks far below, so each field repeats what to look at. */}
                {checks.filter((c) => c.status === 'look' && FIELD_CHECKS[part.id].includes(c.id)).map((c) => (
                  <p key={c.id} className="star-field-note">! {c.label}. {c.detail}</p>
                ))}
              </div>
            ))}
          </div>
          <Box variant="sunken" className="star-verdicts">
            <SectionTitle hint="word counts and rules of thumb, not a judge of quality">Checks</SectionTitle>
            <CheckList checks={checks} />
            <Hint tone="muted" block>
              They cannot tell whether your story is true, relevant or interesting, and a story can meet all five and still be poor. The
              limits are this lesson's rules of thumb, the word lists are English, and the time assumes about 130 words a minute.
            </Hint>
          </Box>
        </div>
        {mine && (draftFailed || clearedFailed) && (
          <Hint tone="bad" block>Not saved: your browser refused the write. Copy your text somewhere safe, or it will be lost on reload.</Hint>
        )}
        <Hint tone="muted" block>
          Kept in this browser only (local storage, when the browser allows it), and this page sends it nowhere. Browser extensions you have installed may still be
          able to read what you type. Leave out names and anything confidential.
        </Hint>
        <Box variant="sunken">
          <SectionTitle hint="common advice, not a rule">Which stories to prepare</SectionTitle>
          <ul className="star-themes">
            {THEMES.map((t) => (
              <li key={t.name}><b>{t.name}.</b> {t.asks}</li>
            ))}
          </ul>
          <Hint tone="muted" block>
            A few true stories can cover many questions. Adapt one by changing what you stress, such as the disagreement or the deadline,
            never what happened.
          </Hint>
        </Box>
      </div>
    </StageFrame>
  );
}
