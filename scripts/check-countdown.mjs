import assert from 'node:assert/strict';
import vm from 'node:vm';

// Exercise the browser script with a fixed clock, without runtime dependencies.
export function checkCountdown(source) {
  const deadline = Date.parse('2027-01-15T23:59:00+05:30');
  const cases = [
    [(34*1440+3*60+23)*60000, '৩৪ দিন ৩ ঘণ্টা ২৩ মিনিট বাকি', '34 days 3 hours 23 minutes left'],
    [1501*60000, '১ দিন ১ ঘণ্টা ১ মিনিট বাকি', '1 day 1 hour 1 minute left'],
    [1440*60000, '১ দিন ০ ঘণ্টা ০ মিনিট বাকি', '1 day 0 hours 0 minutes left'],
    [2881*60000, '২ দিন ০ ঘণ্টা ১ মিনিট বাকি', '2 days 0 hours 1 minute left'],
    [86400000-1, '২৩ ঘণ্টা ৫৯ মিনিট বাকি', '23 hours 59 minutes left'],
    [1381*60000, '২৩ ঘণ্টা ১ মিনিট বাকি', '23 hours 1 minute left'],
    [61*60000, '১ ঘণ্টা ১ মিনিট বাকি', '1 hour 1 minute left'],
    [3600000, '১ ঘণ্টা ০ মিনিট বাকি', '1 hour 0 minutes left'],
    [3600000-1, '৫৯ মিনিট বাকি', '59 minutes left'],
    [120000, '২ মিনিট বাকি', '2 minutes left'],
    [60000, '১ মিনিট বাকি', '1 minute left'],
    [1, '১ মিনিট বাকি', '1 minute left'],
    [0, 'Early Free Access শেষ হয়েছে', 'Early Free Access has ended'],
    [-60000, 'Early Free Access শেষ হয়েছে', 'Early Free Access has ended']
  ];
  let now = deadline-cases[0][0], tick, visibility, ended;
  const timers = ['bn','en'].map(lang=>({lang,setAttribute(name,value) {
    assert.equal(name,'aria-label', 'ticking text must not set aria-live');
    this.label=value;
  }}));
  const document = {
    hidden:false,
    querySelectorAll(selector) { assert.equal(selector,'[data-countdown]'); return timers; },
    documentElement:{classList:{toggle(name,value) { assert.equal(name,'cd-ended'); ended=value; }}},
    addEventListener(name,handler) { assert.equal(name,'visibilitychange'); visibility=handler; }
  };
  vm.runInNewContext(source,{
    Date:class extends Date { static now() { return now; } }, document,
    setInterval(handler,delay) { assert.equal(delay,60000); tick=handler; }
  },{timeout:1000});
  assert.equal(timers[0].textContent,cases[0][1], 'countdown updates on load');
  assert.equal(typeof tick,'function');
  assert.equal(typeof visibility,'function');
  for (const [remaining,bn,en] of cases) {
    now=deadline-remaining;
    tick();
    assert.equal(timers[0].textContent,bn);
    assert.equal(timers[1].textContent,en);
    assert.equal(ended,remaining<=0);
    for (const timer of timers) assert.ok(timer.label.includes(timer.textContent));
  }
  now=deadline-cases[0][0]+60000;
  tick();
  assert.equal(timers[1].textContent,'34 days 3 hours 22 minutes left', 'minute update');
  now=deadline;
  visibility();
  assert.equal(timers[1].textContent,'Early Free Access has ended', 'refresh on return to tab');
  return cases.length;
}
