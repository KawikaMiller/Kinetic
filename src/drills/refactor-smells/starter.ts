export interface Stay {
  plate: string;
  kind: string;
  minutes: number;
  lostTicket?: boolean;
}

export interface Tariff {
  label: string;
  perHour: number;
  maxFee: number;
  points: number;
}

export interface Receipt {
  lines: string[];
  discount: number;
  total: number;
  points: number;
}

/* The code to replace. It is for reading: leave it as it is and write parkingReceipt below. */
export function legacyReceipt(s: any[]) {
  const l: string[] = [];
  let t = 0;
  let p = 0;
  for (let i = 0; i < s.length; i++) {
    let f = 0;
    if (s[i].minutes < 0 || s[i].minutes % 1 !== 0) throw new Error('bad minutes');
    if (s[i].kind === 'car') {
      if (s[i].minutes > 15) {
        f = Math.ceil(s[i].minutes / 60) * 300;
        if (f > 2000) f = 2000;
        p = p + 2;
      }
      if (s[i].lostTicket) f = f + 1500;
      l.push(s[i].plate + ' Car $' + (f / 100).toFixed(2));
    } else if (s[i].kind === 'motorbike') {
      if (s[i].minutes > 15) {
        f = Math.ceil(s[i].minutes / 60) * 100;
        if (f > 600) f = 600;
        p = p + 1;
      }
      if (s[i].lostTicket) f = f + 1500;
      l.push(s[i].plate + ' Motorbike $' + (f / 100).toFixed(2));
    } else if (s[i].kind === 'van') {
      if (s[i].minutes > 15) {
        f = Math.ceil(s[i].minutes / 60) * 500;
        if (f > 3500) f = 3500;
        p = p + 3;
      }
      if (s[i].lostTicket) f = f + 1500;
      l.push(s[i].plate + ' Van $' + (f / 100).toFixed(2));
    } else {
      throw new Error('unknown kind');
    }
    t = t + f;
  }
  let d = 0;
  if (s.length >= 3) d = Math.floor(t / 10);
  return { lines: l, discount: d, total: t - d, points: p };
}

export function parkingReceipt(stays: Stay[], extraTariffs: Record<string, Tariff> = {}): Receipt {
  throw new Error('Not implemented');
}
