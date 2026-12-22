// End-to-end check of the hands-on practice pages in a headless browser: the roadmap, the write-up worksheets,
// a drill page, the editor, and the Web Worker that compiles and runs the learner's code. Needs the dev server running.
//
//   npm run smoke:practice            # screenshots land in .smoke/practice/
//
// The code typed below is deliberately wrong or trivial. It exists to drive every outcome the page can show
// (stub, partial pass, wrong answer, thrown error, syntax error, missing export, timeout, printed output);
// none of it solves a drill.
import { openPage, outPath, sleep, visit } from './lib/browser.mjs';

const { browser, page, errors } = await openPage({ width: 1280, height: 900 });
const failures = [];
const check = (ok, what) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) failures.push(what);
};
const text = (selector) => page.$eval(selector, (el) => el.textContent ?? '').catch(() => '');
const shot = async (name) => page.screenshot({ path: outPath('practice', `${name}.png`) });
page.on('dialog', (d) => d.accept());

/** Replace the editor's contents by typing. Closing brackets overtype, so single-line code comes out as written. */
async function setCode(code) {
  await page.click('.cm-content');
  await page.keyboard.down('Control');
  await page.keyboard.press('a');
  await page.keyboard.up('Control');
  await page.keyboard.press('Backspace');
  await page.keyboard.type(code, { delay: 0 });
}
const run = async () => {
  await page.click('.drill-actions .btn-primary');
  await page.waitForFunction(() => !document.querySelector('.drill-actions .btn-primary')?.disabled, { timeout: 30_000 });
  await sleep(200);
};

// ── Roadmap ───────────────────────────────────────────────────────────────
await visit(page, '/practice', 800);
check((await text('h1')).includes('Practice by hand'), 'roadmap shows its heading');
check((await page.$$('.practice-phase')).length >= 8, 'roadmap lists the phases');
check((await page.$$('a.practice-title')).length >= 9, 'built drills link to their page');
const planned = (await page.$$('.practice-item.is-planned')).length;
const counts = await text('.practice-count');
check(planned > 0 ? counts.includes(`${planned} more planned`) : !counts.includes('planned'), `the header counts the planned items (${planned}): ${counts.trim()}`);
check((await page.$$('.practice-item.is-planned a.practice-title')).length === 0, 'planned items have no link');
await shot('roadmap');

// ── Drill page: the untouched starter ────────────────────────────────────
await visit(page, '/practice/two-sum', 1500);
await page.waitForSelector('.cm-content');
check((await text('.drill-head h1')).includes('Two Sum'), 'drill page shows the title');
check((await text('.cm-content')).includes('Not implemented'), 'editor starts with the starter stub');
await run();
check((await text('.drill-summary')).includes('Nothing to check yet'), 'the untouched stub reads as "nothing to check yet", not a wall of errors');
await shot('drill-stub');

// ── A partial, wrong solution: shows pass, fail and what was expected ────
await setCode('export function twoSum(nums, target) { return [0, 1]; }');
await page.type('.drill-predict input', '1');
await run();
const summary = await text('.drill-summary');
check(/[1-9] of 7 passing/.test(summary), `partial solution reports a count (${summary.trim()})`);
check(summary.includes('you predicted 1'), 'the prediction is compared with the result');
const failBody = await text('.drill-case.is-fail .drill-case-body');
check(failBody.includes('expected [1, 2], got [0, 1]'), `a failure shows input and expected/got (${failBody.trim().slice(0, 80)})`);
await shot('drill-partial');

// ── Printed output is captured ───────────────────────────────────────────
await setCode("export function twoSum(nums, target) { console.log('hello', nums.length); return [0, 1]; }");
await run();
check((await text('.drill-output')).includes('hello 4'), 'console.log output shows under the case that printed it');

// ── A thrown error, a syntax error, a missing export ─────────────────────
await setCode("export function twoSum(nums, target) { throw new TypeError('boom'); }");
await run();
check((await text('.drill-case.is-error .drill-case-body')).includes('TypeError: boom'), 'a thrown error is reported with its type');
await setCode('export function twoSum( {');
await run();
check((await text('.drill-fatal')).includes("didn't run"), 'a syntax error is reported without crashing the page');
await setCode('function twoSum() { return []; }');
await run();
check((await text('.drill-fatal')).includes('export `twoSum`'), 'a missing export names what to export');

// ── Types are stripped, so TypeScript syntax runs ────────────────────────
await setCode('export function twoSum(nums: number[], target: number): number[] { const r: number[] = [0, 1]; return r; }');
await run();
check(/[1-9] of 7 passing/.test(await text('.drill-summary')), 'TypeScript annotations compile and run');

// ── An infinite loop is stopped, not hung ────────────────────────────────
await setCode('export function twoSum() { while (true) {} }');
await page.click('.drill-actions .btn-primary');
await page.waitForSelector('.drill-fatal', { timeout: 20_000 });
check((await text('.drill-fatal')).includes('ran for too long'), 'an infinite loop is stopped with a clear message');
await page.waitForFunction(() => !document.querySelector('.drill-actions .btn-primary')?.disabled, { timeout: 5_000 });
check(true, 'and the page is usable again afterwards');
await shot('drill-timeout');

// ── Code survives a reload; Reset restores the starter ───────────────────
await setCode('export function twoSum(nums, target) { return [9, 9]; }');
await sleep(700);
await page.reload({ waitUntil: 'networkidle0' });
await page.waitForSelector('.cm-content');
check((await text('.cm-content')).includes('[9, 9]'), 'saved code comes back after a reload');
await page.evaluate(() => [...document.querySelectorAll('.drill-actions .btn')].find((b) => b.textContent === 'Reset to starter')?.click());
await sleep(300);
check((await text('.cm-content')).includes('Not implemented'), 'Reset to starter restores the stub');

// ── The lesson page offers the drill ─────────────────────────────────────
await visit(page, '/lesson/hash-table', 1500);
check((await text('.practice-card')).includes('Two Sum'), 'the matching lesson page has a "Practice by hand" card');
check((await text('.topbar-link')).includes('Practice'), 'the top bar links to practice');

// ── A write-up worksheet: saved text, self-check, done and undone ─────────
const button = (label) => page.evaluate((l) => [...document.querySelectorAll('.drill .btn')].find((b) => b.textContent === l)?.click(), label);
const statusOnRoadmap = async (id) => {
  await visit(page, '/practice', 800);
  return page.$eval(`a.practice-title[href$="/practice/${id}"]`, (a) => a.closest('li').querySelector('.practice-status').getAttribute('aria-label'));
};

await visit(page, '/practice/design-url-shortener', 1000);
check((await text('.drill-head h1')).includes('URL Shortener'), 'a write-up opens its worksheet');
check((await page.$$('.practice-field textarea')).length === 6, 'with one labelled box per section');
await page.type('#ws-requirements', 'short links that redirect');
await page.click('.practice-checks input');
await page.reload({ waitUntil: 'networkidle0' });
await page.waitForSelector('#ws-requirements');
check((await page.$eval('#ws-requirements', (el) => el.value)) === 'short links that redirect', 'the text survives a reload');
check(await page.$eval('.practice-checks input', (el) => el.checked), 'and so does a ticked self-check');
check((await statusOnRoadmap('design-url-shortener')) === 'In progress', 'the roadmap shows it in progress');
await visit(page, '/practice/design-url-shortener', 800);
await button('Mark as done');
check((await text('.done-badge')).includes('Done'), 'the learner can mark it done');
check((await statusOnRoadmap('design-url-shortener')) === 'Done', 'the roadmap shows it done');
await visit(page, '/practice/design-url-shortener', 800);
await button('Mark as not done');
check((await page.$('.done-badge')) === null, 'and undo that');

await browser.defaultBrowserContext().overridePermissions(new URL(page.url()).origin, ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write']);
await button('Copy text');
await sleep(300);
const copied = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
check(copied.startsWith('# Design a URL Shortener') && copied.includes('short links that redirect'), 'Copy text puts the worksheet on the clipboard as Markdown');
await shot('writeup-design');
await button('Clear worksheet');
await sleep(200);
check((await page.$eval('#ws-requirements', (el) => el.value)) === '', 'Clear worksheet empties it');

// ── A timed set: picked drills and a timer that outlive the page ──────────
await visit(page, '/practice/timed-pair', 1000);
await button('Pick 2 drills');
const picks = () => page.$$eval('.practice-picks a', (as) => as.map((a) => a.getAttribute('href')));
const picked = await picks();
check(picked.length === 2 && picked[0] !== picked[1], `two different drills are picked (${picked.join(', ')})`);
const clock = () => text('.practice-timer-clock');
check((await clock()) === '45:00', 'the timer starts at 45:00');
await button('Start timer');
await sleep(1300);
check((await clock()) < '45:00', 'and counts down once started');
await page.click('.practice-picks a');
await page.waitForSelector('.cm-content');
await sleep(1100);
await visit(page, '/practice/timed-pair', 800);
check((await clock()) <= '44:58' && (await text('.practice-timer .btn-primary')).startsWith('Pause'), 'it keeps running while a drill is solved');
check((await picks()).join() === picked.join(), 'and the picks are still there');
await page.click('.practice-picks a');
await page.waitForSelector('.practice-chip');
check(/\d+:\d\d · back to your set/.test(await text('.practice-chip')), 'a drill page shows the time left and the way back');
await page.click('.practice-chip');
await page.waitForSelector('.practice-timer');
await button('Pause timer');
const paused = await clock();
await sleep(1300);
check((await clock()) === paused, 'Pause holds the time');
await shot('writeup-timed');
await button('Reset timer');
check((await clock()) === '45:00', 'Reset puts it back');

// ── Work is safe: two tabs, a damaged record, storage that refuses ─────────
await visit(page, '/practice/design-url-shortener', 800);
const other = await browser.newPage();
await other.goto(page.url().replace('design-url-shortener', 'capacity-estimate'), { waitUntil: 'networkidle0' });
await page.bringToFront();
await page.type('#ws-requirements', 'from tab one');
await other.bringToFront();
await other.type('#ws-storage', 'from tab two');
const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('kinetic:write-ups')));
const both = await stored();
check(both['design-url-shortener']?.text.requirements === 'from tab one' && both['capacity-estimate']?.text.storage === 'from tab two', 'two tabs do not wipe each other');
await other.close();
await page.bringToFront();
await page.evaluate(() => localStorage.setItem('kinetic:write-ups', JSON.stringify({ 'design-url-shortener': { text: { requirements: 'precious' } }, 'timed-pair': 7 })));
await page.reload({ waitUntil: 'networkidle0' });
await page.waitForSelector('#ws-requirements');
check((await page.$eval('#ws-requirements', (el) => el.value)) === 'precious', 'a damaged record still shows what was written');
await page.evaluate(() => {
  Storage.prototype.setItem = () => {
    throw new Error('quota');
  };
});
await page.type('#ws-api', 'z');
check((await text('.practice-unsaved')).includes('Not saved'), 'a refused write says the text is not saved');
await page.reload({ waitUntil: 'networkidle0' });

// ── Phone width: nothing pushes the page sideways ────────────────────────
await page.setViewport({ width: 390, height: 844 });
for (const route of ['/practice', '/practice/lru-cache', '/practice/timed-pair', '/practice/design-rate-limiter']) {
  await visit(page, route, 1500);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(overflow <= 0, `${route} fits a 390px phone (overflow ${overflow}px)`);
  await shot(`phone-${route.replaceAll('/', '_')}`);
}

await page.evaluate(() => localStorage.setItem('kinetic:write-ups', JSON.stringify({ 'timed-pair': { done: false, text: {}, checks: [], picks: [], timer: { endsAt: Date.now() + 1500, leftMs: 1500 } } })));
await page.reload({ waitUntil: 'networkidle0' });
await visit(page, '/practice/two-sum', 2500);
check(await page.$eval('.practice-chip', (el) => el.textContent.startsWith('Time is up') && el.getBoundingClientRect().right <= innerWidth).catch(() => false), 'at 390px the chip says when time is up');
await shot('phone-chip');

check(errors.length === 0, `no console errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log('\nPractice smoke passed.');
