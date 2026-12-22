import type { Case } from '../types.ts';
import { callCase, scenario, throwsCase } from '../runner/helpers.ts';

const stay = (plate: string, kind: string, minutes: number, lostTicket?: boolean) => ({ plate, kind, minutes, ...(lostTicket ? { lostTicket } : {}) });
const receipt = (lines: string[], total: number, points: number, discount = 0) => ({ lines, discount, total, points });
const BICYCLE = { label: 'Bicycle', perHour: 50, maxFee: 200, points: 5 };
const SCOOTER = { label: 'Scooter', perHour: 55, maxFee: 400, points: 1 };

export default [
  callCase('No stays', [[]], receipt([], 0, 0), { keepsInputs: true }),
  callCase('A car for just over an hour', [[stay('AB1', 'car', 61)]], receipt(['AB1 Car $6.00'], 600, 2), { keepsInputs: true }),
  callCase('15 minutes is free and earns nothing', [[stay('AB1', 'car', 15), stay('AB2', 'van', 0)]], receipt(['AB1 Car $0.00', 'AB2 Van $0.00'], 0, 0)),
  callCase('16 minutes is charged as an hour', [[stay('AB1', 'car', 16)]], receipt(['AB1 Car $3.00'], 300, 2)),
  callCase('A motorbike', [[stay('M1', 'motorbike', 120)]], receipt(['M1 Motorbike $2.00'], 200, 1)),
  callCase('A van', [[stay('V1', 'van', 60)]], receipt(['V1 Van $5.00'], 500, 3)),
  callCase('A long car stay stops at the maximum', [[stay('AB1', 'car', 600)]], receipt(['AB1 Car $20.00'], 2000, 2)),
  callCase('Motorbike and van maximums', [[stay('M1', 'motorbike', 1000), stay('V1', 'van', 500)]], receipt(['M1 Motorbike $6.00', 'V1 Van $35.00'], 4100, 4)),
  callCase('A lost ticket goes on top of the maximum', [[stay('AB1', 'car', 600, true)]], receipt(['AB1 Car $35.00'], 3500, 2)),
  callCase('A lost ticket on a free stay', [[stay('AB1', 'car', 10, true)]], receipt(['AB1 Car $15.00'], 1500, 0)),
  callCase(
    'Three stays take 10% off',
    [[stay('A', 'car', 60), stay('B', 'motorbike', 60), stay('C', 'van', 60)]],
    receipt(['A Car $3.00', 'B Motorbike $1.00', 'C Van $5.00'], 810, 6, 90),
    { keepsInputs: true },
  ),
  callCase('A new kind of vehicle', [[stay('B2', 'bicycle', 90)], { bicycle: BICYCLE }], receipt(['B2 Bicycle $1.00'], 100, 5), { keepsInputs: true }),
  callCase('A new kind follows the free time, maximum and lost ticket', () => [[stay('B1', 'bicycle', 15), stay('B2', 'bicycle', 900, true)], { bicycle: BICYCLE }], receipt(['B1 Bicycle $0.00', 'B2 Bicycle $17.00'], 1700, 5)),
  callCase(
    'The discount rounds down and counts new kinds',
    [[stay('S', 'scooter', 30), stay('A', 'car', 60), stay('M', 'motorbike', 60)], { scooter: SCOOTER }],
    receipt(['S Scooter $0.55', 'A Car $3.00', 'M Motorbike $1.00'], 410, 4, 45),
  ),
  callCase('Two new kinds at once', [[stay('B', 'bicycle', 60), stay('S', 'scooter', 61)], { bicycle: BICYCLE, scooter: SCOOTER }], receipt(['B Bicycle $0.50', 'S Scooter $1.10'], 160, 6)),
  scenario('A replaced tariff lasts for one call', (subject, t) => {
    const bill = subject as (...args: unknown[]) => unknown;
    const stays = [stay('AB1', 'car', 60)];
    const dear = { car: { label: 'Car (event day)', perHour: 1000, maxFee: 5000, points: 0 } };
    t.equal(bill(stays, dear), receipt(['AB1 Car (event day) $10.00'], 1000, 0), 'with the replacement');
    t.equal(bill(stays), receipt(['AB1 Car $3.00'], 300, 2), 'the next call');
  }),
  scenario('A new kind is forgotten after its call', (subject, t) => {
    const bill = subject as (...args: unknown[]) => unknown;
    bill([stay('B', 'bicycle', 60)], { bicycle: BICYCLE });
    t.throws(() => bill([stay('B', 'bicycle', 60)]));
  }),
  throwsCase('An unknown kind throws', [[stay('X', 'tractor', 60)]]),
  throwsCase('Negative minutes throw', [[stay('X', 'car', -1)]]),
  throwsCase('Part of a minute throws', [[stay('X', 'car', 20.5)]]),
] satisfies Case[];
