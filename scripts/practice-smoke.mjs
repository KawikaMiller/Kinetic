// End-to-end check of the hands-on practice pages in a headless browser: the roadmap, a drill page, the
// editor, and the Web Worker that compiles and runs the learner's code. Needs the dev server running.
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
check((await page.$$('.practice-item.is-planned')).length > 10, 'planned drills show without a link');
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

// ── Phone width: nothing pushes the page sideways ────────────────────────
await page.setViewport({ width: 390, height: 844 });
for (const route of ['/practice', '/practice/lru-cache']) {
  await visit(page, route, 1500);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(overflow <= 0, `${route} fits a 390px phone (overflow ${overflow}px)`);
  await shot(`phone-${route.replaceAll('/', '_')}`);
}

check(errors.length === 0, `no console errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log('\nPractice smoke passed.');
