import { useMemo } from 'react';
import { Box, SectionTitle } from '../../components/Panel';
import { SequenceDiagram, type SequenceActor, type SequenceMessage } from '../../components/SequenceDiagram';
import { Controls, Hint, Segmented } from '../../components/ui';
import { plural } from '../../core/format';
import { type RedirectStatus, requestsSeen, type Requirements, suggestedRedirect } from './model';

const ACTORS: SequenceActor[] = [
  { id: 'client', label: 'Client' },
  { id: 'api', label: 'API' },
  { id: 'store', label: 'Store' },
];
const REDIRECTS = [
  { value: 301 as RedirectStatus, label: '301 permanent' },
  { value: 302 as RedirectStatus, label: '302 temporary' },
];
/** Visits by one person, used to show what a 301 saves. */
const CLICKS = 10;
/** Messages shown after each beat: create (3 messages), then the whole run. */
const LAST_MESSAGE = [2, 5, 5];

export function ApiPanel({ beat, req, redirect, onRedirect }: { beat: number; req: Requirements; redirect: RedirectStatus; onRedirect: (r: RedirectStatus) => void }) {
  const messages = useMemo<SequenceMessage[]>(() => [
    { id: 'create', from: 'client', to: 'api', label: 'POST /links { longUrl }' },
    { id: 'insert', from: 'api', to: 'store', label: 'save code → longUrl' },
    { id: 'created', from: 'api', to: 'client', label: '201 { code }', tone: 'ok' },
    { id: 'get', from: 'client', to: 'api', label: 'GET /{code}' },
    { id: 'lookup', from: 'api', to: 'store', label: 'look up longUrl by code' },
    { id: 'redirect', from: 'api', to: 'client', label: `${redirect} Location: longUrl`, tone: redirect === 301 ? 'ok' : 'info' },
  ], [redirect]);
  const seen = requestsSeen(redirect, CLICKS);
  const mismatch = redirect !== suggestedRedirect(req);

  return (
    <div className="sdf-cols">
      <Box className="sdf-card-static">
        <SectionTitle>Two calls</SectionTitle>
        <SequenceDiagram actors={ACTORS} messages={messages} step={LAST_MESSAGE[beat]} ariaLabel="Create a link, then follow it" />
        <ul className="sdf-list sdf-endpoints">
          <li><code>POST /links</code> body: <code>longUrl</code>{req.aliases && <>, optional <code>alias</code></>}{req.expiry && <>, optional <code>expiresAt</code></>}. Replies 201, or 400 for a bad URL{req.aliases && ', 409 for a taken alias'}.</li>
          <li><code>GET /{'{code}'}</code> replies with a redirect, or 404 for an unknown code{req.expiry && ', 410 once expired'}.</li>
        </ul>
      </Box>
      <Box className="sdf-card-static">
        <SectionTitle>301 or 302?</SectionTitle>
        <Controls>
          <Segmented label="Redirect with" options={REDIRECTS} value={redirect} onChange={onRedirect} />
        </Controls>
        <p className="sdf-note">
          One person opens the same short link {CLICKS} times. The server sees <b>{plural(seen, 'request')}</b>.
          {redirect === 301 ? ' The browser remembers a permanent redirect (simplified: it keeps it for all the visits).' : ' A temporary redirect asks us every time.'}
        </p>
        <p className={`sdf-note ${mismatch ? 'is-bad' : ''}`}>
          {redirect === 301
            ? (req.analytics ? 'Cheap for us, but click counts would miss most visits.' : 'Cheap for us, and nothing needs counting.')
            : (req.analytics ? 'Every click reaches us, so counts are complete.' : 'Every click reaches us, which costs load nobody asked for.')}
        </p>
        <Hint block>Detail on methods and status codes: the REST Resource Design lesson.</Hint>
      </Box>
    </div>
  );
}
