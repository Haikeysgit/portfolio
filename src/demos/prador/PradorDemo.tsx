import { useEffect, useReducer, useState } from 'react';
import { DAYS, SERVICES, TIMES, dayOf, demoReducer, deposit, initialDemo, isTaken, refundOpen, serviceOf, type Job } from './state';
import './prador.css';

// A replica of prador.co.uk in the site's own look (Big Shoulders, Barlow, Alegreya wordmark, purple #4B1E8A), on demo data.
// The live site has a 3D car that drives in, gets washed and shines; here it is a still of the clean car.

const gbp = (n: number) => '£' + (Number.isInteger(n) ? n : n.toFixed(2));
type Tab = 'book' | 'owner';

function Mark() {
  return (
    <span className="pr-mark" aria-hidden="true"><i className="c" /><i className="t" /></span>
  );
}

export default function PradorDemo({ onReset }: { onReset?: () => void }) {
  const [s, dispatch] = useReducer(demoReducer, initialDemo);
  const [tab, setTab] = useState<Tab>('book');
  const [intro, setIntro] = useState(true);
  const [open, setOpen] = useState<{ id: number; what: 'cancel' } | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const { service, day, time } = s.draft;
  const svc = service ? serviceOf(service) : null;
  const d = day ? dayOf(day) : null;

  useEffect(() => {
    if (s.phase !== 'paying') return;
    const t = setTimeout(() => dispatch({ type: 'PAID' }), 1300);
    return () => clearTimeout(t);
  }, [s.phase]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const say = (text: string) => setToast({ id: Date.now(), text });
  const restart = () => onReset?.();
  const back = () => {
    if (s.phase === 'when') dispatch({ type: 'TO', phase: 'pick' });
    else if (s.phase === 'check') dispatch({ type: 'TO', phase: 'when' });
    else setIntro(true);
  };

  const live = s.jobs.filter((j) => j.status === 'booked');
  const toCollect = live.filter((j) => !j.balancePaid).reduce((n, j) => n + serviceOf(j.service).price - deposit(j.service), 0);

  return (
    <div className="prj">
      <div className="pr-shell">
        <header className="pr-top">
          <button type="button" className="pr-logo" onClick={() => { setTab('book'); setIntro(true); }} aria-label="Prador home">
            <Mark /><span>Prador</span>
          </button>
          <button type="button" className="pr-text" onClick={restart}>Restart</button>
        </header>

        {toast && <div key={toast.id} className="pr-toast" role="status">{toast.text}</div>}

        <main className="pr-main pr-screen" key={tab + (intro ? 'intro' : s.phase)}>
          {tab === 'owner' ? (
            <Owner s={s} open={open} setOpen={setOpen} toCollect={toCollect} dispatch={dispatch} say={say} />
          ) : intro && s.phase !== 'booked' ? (
            <section className="pr-hero">
              <h1>Hand car wash.<br /><span>At your door.</span></h1>
              <p className="pr-lede">We clean your car by hand, outside, inside or both, right outside your home.</p>
              <img className="pr-car" src="/images/projects/prador/demo-car.webp" alt="The clean car, wine red, after the wash" />
              <div className="pr-tiles">
                {SERVICES.map((x) => (
                  <button key={x.id} type="button" className={x.id === 'full' ? 'dark' : ''} onClick={() => { dispatch({ type: 'PICK', service: x.id }); setIntro(false); }}>
                    <small>{x.name.split(' ')[0] === 'The' ? 'The Works' : x.name.split(' ')[0]}</small>
                    <b>{gbp(x.price)} <s>{gbp(x.was)}</s></b>
                  </button>
                ))}
              </div>
              <button type="button" className="pr-cta" onClick={() => setIntro(false)}>Book a clean <span aria-hidden="true">↗</span></button>
            </section>
          ) : s.phase === 'pick' ? (
            <section>
              <Steps n={0} onBack={back} />
              <h2 className="pr-h">Which clean?</h2>
              <p className="pr-mut">Launch offer: 20% off for the first customers.</p>
              <div className="pr-pkgs">
                {SERVICES.map((x) => (
                  <button key={x.id} type="button" aria-pressed={service === x.id} onClick={() => dispatch({ type: 'PICK', service: x.id })}>
                    <span className="pr-pkg-top"><b>{x.name}</b><span><s>{gbp(x.was)}</s> {gbp(x.price)}</span></span>
                    <small>{x.desc}</small>
                  </button>
                ))}
              </div>
            </section>
          ) : s.phase === 'when' ? (
            <section>
              <Steps n={1} onBack={back} />
              <h2 className="pr-h">When suits you?</h2>
              <p className="pr-mut">{svc?.name}, {gbp(svc?.price ?? 0)}</p>
              <p className="pr-label">Day</p>
              <div className="pr-days">
                {DAYS.map((x) => (
                  <button key={x.key} type="button" aria-pressed={day === x.key} onClick={() => dispatch({ type: 'WHEN', day: x.key, time: time ?? '' })}>
                    <small>{x.short}</small><b>{x.date}</b><small>Jan</small>
                  </button>
                ))}
              </div>
              <p className="pr-label">Start time</p>
              <div className="pr-times">
                {TIMES.map((t) => {
                  const taken = !!day && isTaken(s, day, t);
                  return (
                    <button key={t} type="button" disabled={!day || taken} aria-pressed={time === t} onClick={() => day && dispatch({ type: 'WHEN', day, time: t })}>
                      {t}{taken && <small>taken</small>}
                    </button>
                  );
                })}
              </div>
              <button type="button" className="pr-next" disabled={!day || !time} onClick={() => dispatch({ type: 'TO', phase: 'check' })}>Continue <span aria-hidden="true">→</span></button>
            </section>
          ) : s.phase === 'check' || s.phase === 'paying' ? (
            <section>
              <Steps n={3} onBack={back} />
              <h2 className="pr-h">Check and book</h2>
              <dl className="pr-sum">
                <div><dt>Clean</dt><dd>{svc?.name}</dd></div>
                <div><dt>Day</dt><dd>{d?.short} {d?.date} January</dd></div>
                <div><dt>Time</dt><dd>{time}</dd></div>
                <div className="total"><dt>Total</dt><dd><s>{gbp(svc!.was)}</s> {gbp(svc!.price)}</dd></div>
                <div><dt>Deposit today</dt><dd>{gbp(deposit(service!))}</dd></div>
                <div><dt>On the day</dt><dd>{gbp(svc!.price - deposit(service!))}</dd></div>
              </dl>
              <p className="pr-note">The price comes from the server's price list. Changing the page can't change what you pay.</p>
              <button type="button" className="pr-next" onClick={() => dispatch({ type: 'PAY' })}>Pay {gbp(deposit(service!))} deposit <span aria-hidden="true">→</span></button>
              {s.phase === 'paying' && (
                <div className="pr-stripe" role="dialog" aria-label="Payment page">
                  <div className="pr-stripe-card">
                    <p className="pr-stripe-top"><Mark /> Prador</p>
                    <p className="pr-stripe-what">Deposit: {svc?.name}</p>
                    <p className="pr-stripe-amt">{gbp(deposit(service!))}.00</p>
                    <div className="pr-stripe-pay"><span className="spin" aria-hidden="true" /> Paying with Apple Pay…</div>
                    <p className="pr-stripe-small">Card details stay on Stripe's page. No real money moves.</p>
                  </div>
                </div>
              )}
            </section>
          ) : (
            <Ticket s={s} onOwner={() => setTab('owner')} />
          )}
        </main>

        <nav className="pr-tabs" aria-label="Demo views">
          <button type="button" aria-current={tab === 'book' ? 'page' : undefined} onClick={() => setTab('book')}>Customer</button>
          <button type="button" aria-current={tab === 'owner' ? 'page' : undefined} onClick={() => { setTab('owner'); setOpen(null); }}>
            Owner page{live.length > 0 && <span className="pr-count">{live.length}</span>}
          </button>
        </nav>
      </div>
    </div>
  );
}

function Steps({ n, onBack }: { n: number; onBack: () => void }) {
  return (
    <div className="pr-steps">
      <button type="button" className="pr-round" onClick={onBack} aria-label="Back">←</button>
      <span className="pr-dots" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} className={i === n ? 'on' : ''} />)}</span>
    </div>
  );
}

function Ticket({ s, onOwner }: { s: ReturnType<typeof demoReducer>; onOwner: () => void }) {
  const mine = s.jobs.find((j) => j.mine)!;
  const svc = serviceOf(mine.service);
  const d = dayOf(mine.day);
  return (
    <section className="pr-booked">
      <span className="pr-tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} /></svg></span>
      <h2 className="pr-h center">You're booked</h2>
      <article className="pr-ticket">
        <p className="pr-dow">{d.short === 'Sat' ? 'Saturday' : { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday' }[d.short]}</p>
        <p className="pr-date">{d.date} Jan</p>
        <p className="pr-meta"><b>{mine.time}</b> · {svc.name}</p>
        <div className="pr-tear" aria-hidden="true" />
        <div className="pr-money"><span>Deposit</span><span><em>Paid</em> {gbp(deposit(mine.service))}</span></div>
        <div className="pr-money"><span>On the day</span><span>{gbp(svc.price - deposit(mine.service))}</span></div>
        <div className="pr-money sum"><span>Total</span><b>{gbp(svc.price)}</b></div>
      </article>
      <p className="pr-mut center">A confirmation email is on its way. We'll call you the day before.</p>
      <button type="button" className="pr-next" onClick={onOwner}>See it on the owner page <span aria-hidden="true">→</span></button>
    </section>
  );
}

function Owner({ s, open, setOpen, toCollect, dispatch, say }: {
  s: ReturnType<typeof demoReducer>;
  open: { id: number; what: 'cancel' } | null;
  setOpen: (o: { id: number; what: 'cancel' } | null) => void;
  toCollect: number;
  dispatch: (a: Parameters<typeof demoReducer>[1]) => void;
  say: (t: string) => void;
}) {
  const live = s.jobs.filter((j) => j.status === 'booked');
  const days = DAYS.filter((d) => s.jobs.some((j) => j.day === d.key));
  return (
    <section>
      <div className="pr-ow-sum">
        <div><b>{live.length}</b><span>jobs</span></div>
        <div><b>{gbp(toCollect)}</b><span>to collect</span></div>
        <div><b>{s.refunds}</b><span>{s.refunds === 1 ? 'refund' : 'refunds'}</span></div>
      </div>
      {days.map((d) => (
        <div key={d.key} className="pr-day">
          <h3>{d.away === 0 ? 'Today' : d.away === 1 ? 'Tomorrow' : d.short} <small>{d.date} January</small></h3>
          {s.jobs.filter((j) => j.day === d.key).map((j) => (
            <JobCard key={j.id} j={j} open={open?.id === j.id} toggle={() => setOpen(open?.id === j.id ? null : { id: j.id, what: 'cancel' })} dispatch={dispatch} say={say} />
          ))}
        </div>
      ))}
    </section>
  );
}

function JobCard({ j, open, toggle, dispatch, say }: {
  j: Job; open: boolean; toggle: () => void;
  dispatch: (a: Parameters<typeof demoReducer>[1]) => void; say: (t: string) => void;
}) {
  const svc = serviceOf(j.service);
  const dep = deposit(j.service);
  const rest = svc.price - dep;
  const ruleRefund = refundOpen(dayOf(j.day).away);
  if (j.status === 'cancelled') {
    return <div className="pr-cancelled"><b>{j.time}</b> {j.name} · {svc.name}<span>Cancelled, deposit {j.refunded ? 'refunded' : 'kept'}</span></div>;
  }
  const cancel = (refund: boolean) => {
    dispatch({ type: 'CANCEL', id: j.id, refund });
    say(refund ? `Refunded ${gbp(dep)} to ${j.name === 'You' ? 'you' : j.name}. Pressing again can't refund twice.` : 'Cancelled. Deposit kept.');
  };
  return (
    <article className={`pr-job ${j.mine ? 'mine' : ''}`}>
      <div className="pr-job-head">
        <span className="pr-job-time">{j.time.replace(/ (am|pm)/, '')}<small>{j.time.slice(-2)}</small></span>
        <span><b>{svc.name}</b><small>{j.name}{j.mine && ' (your booking)'}</small></span>
      </div>
      <div className="pr-money-box">
        <div><span>Deposit</span><b>{gbp(dep)}</b><em className="ok">Paid</em></div>
        <div><span>On the day</span><b>{gbp(rest)}</b><em className={j.balancePaid ? 'ok' : 'todo'}>{j.balancePaid ? 'Paid' : 'To collect'}</em></div>
        {!j.balancePaid && (
          <div className="pr-collect">
            {j.link ? (
              <button type="button" className="wa" onClick={() => say(`WhatsApp opens with the payment link for ${gbp(rest)}, ready to send.`)}>Send payment link on WhatsApp</button>
            ) : (
              <button type="button" className="ink" onClick={() => { dispatch({ type: 'LINK', id: j.id }); say('Payment link made on Stripe.'); }}>Make payment link for {gbp(rest)}</button>
            )}
            <button type="button" className="line" onClick={() => { dispatch({ type: 'CASH', id: j.id }); say('Marked as paid in cash.'); }}>Paid in cash or transfer</button>
          </div>
        )}
      </div>
      <button type="button" className={`pr-cancel ${open ? 'is-open' : ''}`} aria-expanded={open} onClick={toggle}>Cancel</button>
      {open && (
        <div className="pr-rule">
          <p>{ruleRefund ? 'Two or more days to go, so the deposit goes back.' : 'Less than two days to go, so the deposit is kept.'}</p>
          {ruleRefund ? (
            <>
              <button type="button" className="red" onClick={() => cancel(true)}>Cancel and refund {gbp(dep)}</button>
              <button type="button" className="line" onClick={() => cancel(false)}>Cancel and keep deposit</button>
            </>
          ) : (
            <>
              <button type="button" className="red" onClick={() => cancel(false)}>Cancel and keep {gbp(dep)}</button>
              <button type="button" className="line" onClick={() => cancel(true)}>Refund {gbp(dep)} anyway</button>
            </>
          )}
        </div>
      )}
    </article>
  );
}
