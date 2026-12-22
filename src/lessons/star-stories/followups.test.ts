import { describe, expect, it } from 'vitest';
import { FOLLOW_UPS, tally } from './followups';

describe('follow-ups', () => {
  it('gives each question three replies, exactly one of which holds up', () => {
    for (const f of FOLLOW_UPS) {
      expect(f.replies).toHaveLength(3);
      expect(f.replies.filter((r) => r.verdict === 'holds')).toHaveLength(1);
    }
  });
  it('does not always put the reply that holds up in the same place', () => {
    expect(new Set(FOLLOW_UPS.map((f) => f.replies.findIndex((r) => r.verdict === 'holds'))).size).toBeGreaterThan(1);
  });
  it('counts answered and holding, ignoring unknown picks', () => {
    expect(tally({})).toEqual({ answered: 0, holding: 0 });
    expect(tally({ yours: 1, other: 1, number: 9, nonsense: 0 })).toEqual({ answered: 2, holding: 1 });
  });
});
