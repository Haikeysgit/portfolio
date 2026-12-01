// The rules behind the Prador demo, on demo data. They mirror the live site: prices from the price list, a 50% deposit,
// refunds open until two days before the clean, and owner actions that can't double up (refund once, link once).

export type ServiceId = 'exterior' | 'interior' | 'full';
export const SERVICES: { id: ServiceId; name: string; price: number; was: number; desc: string }[] = [
  { id: 'exterior', name: 'Exterior Wash', price: 32, was: 40, desc: 'Wheels and tyres, a foam hand wash, then dried and protected.' },
  { id: 'interior', name: 'Interior Clean', price: 48, was: 60, desc: 'Vacuumed top to bottom, every surface wiped, the glass cleaned.' },
  { id: 'full', name: 'The Works', price: 72, was: 90, desc: 'Everything in both, plus a clay treatment for smooth paint.' },
];
export const serviceOf = (id: ServiceId) => SERVICES.find((s) => s.id === id)!;
export const deposit = (id: ServiceId) => serviceOf(id).price / 2;

/** The live rule: cancel by the end of the day two days before the clean for the deposit back. */
export const refundOpen = (daysAway: number) => daysAway >= 2;

export const DAYS = [
  { key: 'mon', short: 'Mon', date: 4, away: 0 },
  { key: 'tue', short: 'Tue', date: 5, away: 1 },
  { key: 'wed', short: 'Wed', date: 6, away: 2 },
  { key: 'thu', short: 'Thu', date: 7, away: 3 },
  { key: 'fri', short: 'Fri', date: 8, away: 4 },
  { key: 'sat', short: 'Sat', date: 9, away: 5 },
] as const;
export type DayKey = (typeof DAYS)[number]['key'];
export const dayOf = (k: DayKey) => DAYS.find((d) => d.key === k)!;
export const TIMES = ['8:00 am', '10:00 am', '12:00 pm', '2:00 pm', '4:00 pm', '6:00 pm'];

export type Job = {
  id: number; name: string; service: ServiceId; day: DayKey; time: string; mine?: boolean;
  status: 'booked' | 'cancelled'; depositPaid: boolean; balancePaid: boolean; link: boolean; refunded: boolean;
};
export type DemoState = {
  phase: 'pick' | 'when' | 'check' | 'paying' | 'booked';
  draft: { service: ServiceId | null; day: DayKey | null; time: string | null };
  jobs: Job[];
  refunds: number;
};

const job = (id: number, name: string, service: ServiceId, day: DayKey, time: string, more: Partial<Job> = {}): Job => ({
  id, name, service, day, time, status: 'booked', depositPaid: true, balancePaid: false, link: false, refunded: false, ...more,
});

export const initialDemo: DemoState = {
  phase: 'pick',
  draft: { service: null, day: null, time: null },
  jobs: [
    job(1, 'Amara O.', 'interior', 'mon', '10:00 am'),
    job(2, 'Tom W.', 'exterior', 'tue', '2:00 pm', { link: true }),
    job(3, 'Priya S.', 'full', 'thu', '8:00 am', { balancePaid: true }),
  ],
  refunds: 0,
};

export const isTaken = (s: DemoState, day: DayKey, time: string) =>
  s.jobs.some((j) => j.status === 'booked' && j.day === day && j.time === time);

export type DemoAction =
  | { type: 'PICK'; service: ServiceId }
  | { type: 'WHEN'; day: DayKey; time: string }
  | { type: 'TO'; phase: DemoState['phase'] }
  | { type: 'PAY' }
  | { type: 'PAID' }
  | { type: 'LINK'; id: number }
  | { type: 'CASH'; id: number }
  | { type: 'CANCEL'; id: number; refund: boolean };

const update = (s: DemoState, id: number, f: (j: Job) => Job): DemoState => ({ ...s, jobs: s.jobs.map((j) => (j.id === id ? f(j) : j)) });

export function demoReducer(s: DemoState, a: DemoAction): DemoState {
  switch (a.type) {
    case 'PICK':
      return { ...s, phase: 'when', draft: { ...s.draft, service: a.service } };
    case 'WHEN':
      // a taken slot is refused, the way the server refuses it
      if (isTaken(s, a.day, a.time)) return { ...s, draft: { ...s.draft, day: a.day, time: null } };
      return { ...s, draft: { ...s.draft, day: a.day, time: a.time } };
    case 'TO':
      return { ...s, phase: a.phase };
    case 'PAY':
      return { ...s, phase: 'paying' };
    case 'PAID': {
      const { service, day, time } = s.draft;
      if (!service || !day || !time) return s;
      const id = Math.max(...s.jobs.map((j) => j.id)) + 1;
      return { ...s, phase: 'booked', jobs: [...s.jobs, job(id, 'You', service, day, time, { mine: true })] };
    }
    case 'LINK':
      return update(s, a.id, (j) => (j.link || j.balancePaid ? j : { ...j, link: true }));
    case 'CASH':
      return update(s, a.id, (j) => ({ ...j, balancePaid: true }));
    case 'CANCEL': {
      const j = s.jobs.find((x) => x.id === a.id);
      if (!j || j.status !== 'booked') return s; // a second tap finds it already cancelled: no second refund
      const refund = a.refund && j.depositPaid && !j.refunded;
      return { ...update(s, a.id, (x) => ({ ...x, status: 'cancelled', refunded: refund })), refunds: s.refunds + (refund ? 1 : 0) };
    }
  }
}
