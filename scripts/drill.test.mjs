import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';

const CLI = fileURLToPath(new URL('./drill.mjs', import.meta.url));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kinetic-drill-'));

/** Runs the CLI on a stand-in for `two-sum` with the given body. */
function run(name, body) {
  const file = path.join(dir, `${name}.ts`);
  fs.writeFileSync(file, body);
  return spawnSync(process.execPath, [CLI, 'two-sum', '--file', file], {
    encoding: 'utf8',
    env: { ...process.env, DRILL_TIMEOUT_MS: '1500' },
    timeout: 20_000,
  });
}

describe('npm run drill', () => {
  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

  it('stops a file that never gives the event loop back', () => {
    const result = run('starve', 'export async function twoSum() { for (;;) await null; }\n');
    expect(result.stderr).toContain('Stopped: still running');
    expect(result.status).not.toBe(0);
  });

  it('exits when the file leaves a timer running', () => {
    const result = run('timer', 'setInterval(() => {}, 1000);\nexport function twoSum() { return []; }\n');
    expect(result.status).toBe(1);
    expect(result.stdout).toContain('passing');
  });
});
