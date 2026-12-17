import { Box, SectionTitle } from '../../components/Panel';
import { Controls, Hint, Segmented, Toggle } from '../../components/ui';
import { type Availability, reactions, type Requirements, STAGES } from './model';
import { downtimeMinutesPerYear, downtimeText } from './numbers';

const AVAILABILITY = [
  { value: 99.9 as Availability, label: '99.9%' },
  { value: 99.99 as Availability, label: '99.99%' },
];

export function RequirementsPanel({ req, onChange }: { req: Requirements; onChange: (patch: Partial<Requirements>) => void }) {
  const later = reactions(req);
  return (
    <div className="sdf-cols">
      <Box className="sdf-card-static">
        <SectionTitle>Functional: what it does</SectionTitle>
        <ul className="sdf-list">
          <li>Create a short link for a long URL.</li>
          <li>Visiting the short link redirects to the long URL.</li>
        </ul>
        <SectionTitle>Non-functional: how well</SectionTitle>
        <Controls>
          <Toggle label="Custom aliases" value={req.aliases} onChange={(aliases) => onChange({ aliases })} off="No" on="Yes" />
          <Toggle label="Links expire" value={req.expiry} onChange={(expiry) => onChange({ expiry })} off="No" on="Yes" />
          <Toggle label="Click analytics" value={req.analytics} onChange={(analytics) => onChange({ analytics })} off="No" on="Yes" />
          <Segmented label="Availability" options={AVAILABILITY} value={req.availability} onChange={(availability) => onChange({ availability })} />
        </Controls>
        <Hint block>
          {req.availability}% allows about {downtimeText(downtimeMinutesPerYear(req.availability))} of downtime a year. Also assumed: redirects answer in under 100 ms at p99, and a created link survives the loss of a machine.
        </Hint>
      </Box>
      <Box className="sdf-card-static">
        <SectionTitle>What your choices change later</SectionTitle>
        <ul className="sdf-list">
          {later.map((r) => (
            <li key={r.text}><b className="sdf-stage-tag">{STAGES.find((s) => s.id === r.stage)?.name}</b> {r.text}</li>
          ))}
        </ul>
      </Box>
    </div>
  );
}
