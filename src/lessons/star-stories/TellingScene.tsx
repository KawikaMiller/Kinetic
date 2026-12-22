import { Fragment, useMemo, useState, type ReactNode } from 'react';
import { Box, SectionTitle } from '../../components/Panel';
import { StageFrame } from '../../components/StageFrame';
import { Legend, Provenance, ProvenanceRow, Segmented } from '../../components/ui';
import { usePlayer } from '../../core/usePlayer';
import { CheckList } from './CheckList';
import { tellingFrames } from './frames';
import { PART_LEGEND } from './legend';
import { PartsBar } from './PartsBar';
import { PARTS, checkStory, countParts, sharePercent, totalWords, type Story } from './model';
import { EXAMPLES, exampleById, type ExampleId } from './stories';

const SIDES = [
  { id: 'weak', title: 'Weak telling', tone: 'bad' },
  { id: 'strong', title: 'Strong telling', tone: 'ok' },
] as const;

/** The story as far as it has been told: untold parts are blank. */
const toldSoFar = (story: Story, told: number): Story =>
  Object.fromEntries(PARTS.map((p, i) => [p.id, i < told ? story[p.id] : ''])) as Story;

export function TellingScene({ picker }: { picker: ReactNode }) {
  const [exampleId, setExampleId] = useState<ExampleId>('deploy');
  const example = exampleById(exampleId);
  const frames = useMemo(() => tellingFrames(example), [example]);
  const player = usePlayer(frames, { autoplayOnChange: false });
  const { told, current } = player.frame;
  const finished = player.atEnd;
  // Both bars share one scale, so a longer story looks longer.
  const longest = Math.max(...SIDES.map((s) => totalWords(countParts(example[s.id]))));

  return (
    <StageFrame
      height={420}
      player={player}
      legend={<Legend items={PART_LEGEND} />}
      controls={[
        <Fragment key="scene">{picker}</Fragment>,
        <Segmented key="story" label="Story" options={EXAMPLES.map((e) => ({ value: e.id, label: e.label }))} value={exampleId} onChange={setExampleId} />,
      ]}
    >
      <div className="star-stage stage-pad">
        <p className="star-question">"{example.question}"</p>
        <div className="star-two">
          {SIDES.map((side) => {
            const counts = countParts(toldSoFar(example[side.id], told));
            return (
              <div key={side.id} className={`star-side tone-${side.tone}`}>
                <span className="star-side-title">{side.title}</span>
                <span className="star-side-words">{totalWords(counts)} words</span>
                <PartsBar counts={counts} max={longest} label={side.title} />
              </div>
            );
          })}
        </div>

        {PARTS.map((part, i) => (
          <Box key={part.id} className={`star-row tone-${part.tone}${current === part.id ? ' is-now' : ''}${i < told ? '' : ' is-untold'}`}>
            <SectionTitle hint={part.asks}>{part.name}</SectionTitle>
            {i < told ? (
              <div className="star-two">
                {SIDES.map((side) => (
                  <blockquote key={side.id} className={`star-line tone-${side.tone}`}>
                    <span className="star-line-who">
                      {side.title}: {sharePercent(countParts(example[side.id]), part.id)}% of its words
                    </span>
                    {example[side.id][part.id]}
                  </blockquote>
                ))}
              </div>
            ) : (
              <p className="empty-note">Not told yet.</p>
            )}
          </Box>
        ))}

        {finished && (
          <div className="star-two">
            {SIDES.map((side) => (
              <Box key={side.id} variant="sunken">
                <SectionTitle>{side.title}: the checks</SectionTitle>
                <CheckList checks={checkStory(example[side.id])} />
              </Box>
            ))}
          </div>
        )}
      </div>
      <ProvenanceRow>
        <Provenance kind="invented">both stories, their people and their numbers</Provenance>
      </ProvenanceRow>
    </StageFrame>
  );
}
