import { describe, expect, it } from 'vitest';
import { DAYS, SERVICES, deposit, initialDemo, demoReducer, refundOpen, type DemoAction, type DemoState } from './state';

const run = (...a: DemoAction[]) => a.reduce<DemoState>(demoReducer, initialDemo);
const book = (): DemoAction[] => [
  { type: 'PICK', service: 'full' },
  { type: 'WHEN', day: DAYS[3].key, time: '10:00 am' },
  { type: 'PAID' },
];

describe('money', () => {
  it('prices match the live site', () => expect(SERVICES.map((s) => s.price)).toEqual([32, 48, 72]));
  it('the deposit is half the price', () => expect(deposit('full')).toBe(36));
  it('an odd price splits to the penny', () => expect(deposit('exterior')).toBe(16));
});

describe('refund rule', () => {
  it('two or more days away: the deposit goes back', () => expect(refundOpen(2)).toBe(true));
  it('the day before: the deposit is kept', () => expect(refundOpen(1)).toBe(false));
});

describe('booking', () => {
  it("a time someone already booked can't be picked", () => {
    const taken = initialDemo.jobs[0];
    expect(run({ type: 'PICK', service: 'exterior' }, { type: 'WHEN', day: taken.day, time: taken.time }).draft.time).toBeNull();
  });
  it('paying confirms the booking and puts it on the owner page, deposit paid', () => {
    const s = run(...book());
    const mine = s.jobs.find((j) => j.mine)!;
    expect(s.phase).toBe('booked');
    expect(mine).toMatchObject({ service: 'full', status: 'booked', depositPaid: true, balancePaid: false });
  });
});

describe('owner page', () => {
  const id = () => run(...book()).jobs.find((j) => j.mine)!.id;
  it('refund pressed twice refunds once', () => {
    const s = run(...book(), { type: 'CANCEL', id: id(), refund: true }, { type: 'CANCEL', id: id(), refund: true });
    expect(s.refunds).toBe(1);
    expect(s.jobs.find((j) => j.id === id())).toMatchObject({ status: 'cancelled', refunded: true });
  });
  it('paid in cash marks the rest as paid', () => {
    expect(run(...book(), { type: 'CASH', id: id() }).jobs.find((j) => j.id === id())!.balancePaid).toBe(true);
  });
  it('a payment link is made once, then sent', () => {
    const s = run(...book(), { type: 'LINK', id: id() }, { type: 'LINK', id: id() });
    expect(s.jobs.find((j) => j.id === id())!.link).toBe(true);
  });
  it('cancel and keep the deposit: no refund', () => {
    const s = run(...book(), { type: 'CANCEL', id: id(), refund: false });
    expect(s.refunds).toBe(0);
    expect(s.jobs.find((j) => j.id === id())).toMatchObject({ status: 'cancelled', refunded: false });
  });
});
