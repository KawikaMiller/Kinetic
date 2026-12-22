import { type ReactNode } from 'react';
import { Box, SectionTitle } from '../../components/Panel';
import { StageFrame } from '../../components/StageFrame';
import { Button, Hint, Provenance, ProvenanceRow, Segmented, Stat, Stats } from '../../components/ui';
import { useIntroCaption } from '../../core/caption';
import { FOLLOW_START, FOLLOW_UPS, VERDICT_TEXT, tally, type FollowState, type FollowUp } from './followups';
import { PARTS } from './model';
import { exampleById } from './stories';

/** Plain buttons, not a radio group: tabbing through the replies must not choose one and give away its rating. */
function Replies({ followUp, pick, onPick }: { followUp: FollowUp; pick: number | undefined; onPick: (i: number) => void }) {
  return (
    <div className="star-replies" role="group" aria-label={followUp.question}>
      {followUp.replies.map((reply, i) => {
        const on = i === pick;
        const verdict = VERDICT_TEXT[reply.verdict];
        return (
          <button key={reply.text} type="button" aria-pressed={on} className={`star-reply${on ? ` is-on tone-${verdict.tone}` : ''}`} onClick={() => onPick(i)}>
            <span>{reply.text}</span>
            {on && <span className="star-reply-why"><b>{verdict.label}.</b> {reply.why}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function FollowScene({ picker, state, onState }: { picker: ReactNode; state: FollowState; onState: (next: FollowState) => void }) {
  const followUp = FOLLOW_UPS.find((f) => f.id === state.at)!;
  const pick = state.picks[followUp.id];
  const story = exampleById('deploy').strong;
  const { answered, holding } = tally(state.picks);

  useIntroCaption(
    pick === undefined
      ? <>The story is told. Now the listener digs in. Pick the reply you would give.</>
      : <>Your reply is rated <b>{VERDICT_TEXT[followUp.replies[pick].verdict].label}</b>, with the reason under it. Try the others, or another follow-up.</>,
    [followUp.id, pick],
  );

  return (
    <StageFrame
      height={420}
      stats={
        <Stats>
          <Stat label="Answered" value={`${answered}/${FOLLOW_UPS.length}`} sub="follow-ups" />
          <Stat label="Held up" value={holding} sub="of the replies you chose" />
        </Stats>
      }
      controls={[
        <>{picker}</>,
        <>
          <Segmented label="Follow-up" options={FOLLOW_UPS.map((f) => ({ value: f.id, label: f.short }))} value={state.at} onChange={(at) => onState({ ...state, at })} />
          <Button softDisabled={answered === 0} onClick={() => onState(FOLLOW_START)}>Start over</Button>
        </>,
      ]}
    >
      <div className="star-stage stage-pad">
        <Box variant="sunken">
          <SectionTitle hint="the strong telling of the failing release">The story</SectionTitle>
          <p className="star-recap">
            {PARTS.map((p) => (
              <span key={p.id} className={`tone-${p.tone}`}>{story[p.id]} </span>
            ))}
          </p>
        </Box>
        <Box>
          <SectionTitle>The listener asks</SectionTitle>
          <p className="star-question">"{followUp.question}"</p>
          <Replies followUp={followUp} pick={pick} onPick={(i) => onState({ ...state, picks: { ...state.picks, [followUp.id]: i } })} />
          {pick === undefined && <Hint block>Pick a reply to see how it lands.</Hint>}
        </Box>
      </div>
      <ProvenanceRow>
        <Provenance kind="invented">the story, the replies and how each is rated: one view of what lands well, not a rule</Provenance>
      </ProvenanceRow>
    </StageFrame>
  );
}
