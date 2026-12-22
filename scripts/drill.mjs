// Run a drill's tests against a TypeScript file you edit in VS Code: the same cases the browser editor runs.
//
//   npm run drill -- two-sum              # creates practice/ts/two-sum.ts from the starter if missing, then runs it
//   npm run drill -- two-sum --watch      # re-run whenever the file is saved
//   npm run drill -- two-sum --file path  # run a different file
//   npm run drill -- --list               # every drill, with where its file would live
//
// Node loads the .ts files directly (type stripping), so a solution may use type annotations but not
// enums, namespaces or parameter properties.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Worker } from 'node:worker_threads';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DRILLS_DIR = path.join(ROOT, 'src', 'drills');
const WORK_DIR = path.join(ROOT, 'practice', 'ts');

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const id = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--file');

const drillIds = () =>
  fs
    .readdirSync(DRILLS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(DRILLS_DIR, d.name, 'meta.ts')))
    .map((d) => d.name)
    .sort();

if (flag('list') || !id) {
  console.log('Drills (npm run drill -- <id>):');
  for (const name of drillIds()) console.log(`  ${name.padEnd(26)} practice/ts/${name}.ts`);
  process.exit(id || flag('list') ? 0 : 1);
}
if (!drillIds().includes(id)) {
  console.error(`No drill called "${id}". Run \`npm run drill -- --list\` to see them.`);
  process.exit(1);
}

const file = path.resolve(option('file') ?? path.join(WORK_DIR, `${id}.ts`));
if (!fs.existsSync(file)) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.copyFileSync(path.join(DRILLS_DIR, id, 'starter.ts'), file);
  console.log(`Created ${path.relative(ROOT, file)} from the starter. Edit it, then save.\n`);
}

const { runCases } = await import(pathToFileURL(path.join(DRILLS_DIR, 'runner', 'runCases.ts')));
const { createOutputCapture } = await import(pathToFileURL(path.join(DRILLS_DIR, 'runner', 'console.ts')));
const meta = (await import(pathToFileURL(path.join(DRILLS_DIR, id, 'meta.ts')))).default;
const cases = (await import(pathToFileURL(path.join(DRILLS_DIR, id, 'cases.ts')))).default;

const paint = (code, s) => (process.stdout.isTTY ? `\x1b[${code}m${s}\x1b[0m` : s);
const green = (s) => paint(32, s);
const red = (s) => paint(31, s);
const yellow = (s) => paint(33, s);
const dim = (s) => paint(2, s);

// A promise the learner's code rejects and nobody awaits must not take the runner (or --watch) down with it.
process.on('unhandledRejection', (error) => console.error(red(`Unhandled rejection: ${error instanceof Error ? error.message : error}`)));

/** A whole run that takes longer than this is stopped. The environment override is for the test. */
const RUN_LIMIT_MS = Number(process.env.DRILL_TIMEOUT_MS) || 60_000;

// Code that loops on `await` or never loops back at all starves every timer on this thread, the per-case
// time limit included. Only another thread can still stop it.
function startWatchdog() {
  const message = `\nStopped: still running after ${RUN_LIMIT_MS / 1000} s. The case after the last one above never finished.\n`;
  return new Worker(
    `const { workerData } = require('node:worker_threads');
     setTimeout(() => {
       require('node:fs').writeSync(2, workerData.message);
       process.kill(process.pid, 'SIGKILL');
     }, workerData.limit);`,
    { eval: true, workerData: { message, limit: RUN_LIMIT_MS } },
  );
}

let runNumber = 0;
async function runOnce() {
  const watchdog = startWatchdog();
  const solved = await runFile();
  // Stand the watchdog down only once the event loop answers again: a loop the file left behind would block it.
  await new Promise((resolve) => setImmediate(resolve));
  await watchdog.terminate();
  return solved;
}

async function runFile() {
  console.log(`${paint(1, meta.title)} ${dim(`(${path.relative(ROOT, file)})`)}`);
  let subject;
  const capture = createOutputCapture();
  // Printed output belongs under the case that printed it, so route the file's console through the capture.
  const realLog = console.log;
  try {
    // A fresh URL each run: Node caches modules by URL, and a watched file must be re-read.
    const mod = await import(`${pathToFileURL(file).href}?run=${++runNumber}`);
    subject = mod[meta.entry];
    if (subject === undefined) throw new Error(`The file has to export \`${meta.entry}\`.`);
  } catch (error) {
    console.log(red(`\nYour file didn't load: ${error instanceof Error ? error.message : error}`));
    return false;
  }
  const report = (r) => {
    const mark = r.verdict === 'pass' ? green('✓') : r.verdict === 'fail' ? red('✗') : yellow('!');
    realLog(`  ${mark} ${r.name} ${dim(`${r.ms} ms`)}`);
    if (r.verdict !== 'pass' && !r.unimplemented) {
      if (r.input) realLog(dim(`      input   ${r.input}`));
      if (r.message) realLog(`      ${r.verdict === 'fail' ? 'result ' : 'threw  '} ${r.message}`);
    }
    for (const line of r.output) realLog(dim(`      | ${line}`));
  };
  // Each result prints as it arrives, so a case that runs for a long time is the one after the last line.
  const onEvent = (event) => {
    if (event.type === 'case') report(event.result);
  };
  console.log = capture.log;
  let results;
  let summary;
  try {
    ({ results, summary } = await runCases(subject, cases, { capture, onEvent }));
  } finally {
    console.log = realLog;
  }

  const stubOnly = results.every((r) => r.unimplemented);
  console.log(
    stubOnly
      ? yellow('\nNothing to check yet: the starter still says "Not implemented".')
      : `\n${summary.solved ? green(`${summary.passed} of ${summary.total} passing: solved`) : `${summary.passed} of ${summary.total} passing`}`,
  );
  return summary.solved;
}

if (flag('watch')) {
  await runOnce();
  console.log(dim('\nWatching for changes. Ctrl+C to stop.'));
  let timer;
  fs.watch(file, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      console.log('\n' + '─'.repeat(60));
      void runOnce();
    }, 150);
  });
} else {
  const code = (await runOnce()) ? 0 : 1;
  // Timers the file left running would otherwise keep the process alive. Exit once the output is flushed.
  process.stdout.write('', () => process.exit(code));
}
