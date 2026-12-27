import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const archive = execFileSync('git', ['archive', 'HEAD']);
const cli = join(homedir(), '.source/bin/src.mjs');
for (let i = 1; i <= 3; i++) {
  const root = mkdtempSync(join(tmpdir(), 'safeish-ci-'));
  const env = { PATH: process.env.PATH, HOME: root, TMPDIR: tmpdir(), CI: 'true' };
  const cwd = join(root, 'project');
  const clearSteps = () =>
    rmSync(join(root, '.cache/tanstack-source/ci'), { recursive: true, force: true });
  const read = (path: string) => readFileSync(join(cwd, path), 'utf8');
  const write = (path: string, text: string) => writeFileSync(join(cwd, path), text);

  function run(label: string, hits: string[] = [], budget = 0) {
    const start = performance.now();
    const result = spawnSync(process.execPath, [cli, 'ci', 'run', 'ci', 'verify'], {
      cwd,
      env,
      encoding: 'utf8',
    });
    const seconds = (performance.now() - start) / 1000;
    const log = result.stdout + result.stderr;
    if (label === 'broken test') {
      assert.equal(result.status, 1, log);
      assert.match(log, /expected 3 to be 4/, log);
      return;
    }
    assert.equal(result.status, 0, log);
    const cached = [...log.matchAll(/^--- (.+?) \(cached\): passed/gm)].map((match) => match[1]);
    assert.deepEqual(cached, hits, log);
    console.log(
      `${label}: ${seconds.toFixed(3)}s / <${budget}s ${seconds < budget ? 'pass' : 'over'}`,
    );
  }

  function checkout() {
    execFileSync('git', ['init', '-q', cwd]);
    execFileSync('tar', ['xf', '-'], { cwd, input: archive });
    execFileSync('git', ['add', '-A'], { cwd });
  }

  try {
    checkout();
    run('cold', [], 5);
    rmSync(cwd, { recursive: true });
    clearSteps();
    checkout();
    run('fresh checkout with warm store', [], 5);
    const test = 'test/safe.spec.ts';
    const src = 'src/result.ts';
    const originalTest = read(test);
    const originalSource = read(src);
    clearSteps();
    rmSync(join(cwd, 'dist'), { recursive: true, force: true });
    run('warm', [], 5);
    const files = ['dist/index.js', 'dist/index.js.map', 'dist/index.d.ts'];
    const expected = files.map(read);
    rmSync(join(cwd, 'dist'), { recursive: true });
    run('unchanged', ['Check and test', 'Validate tarball'], 1);
    assert.deepEqual(files.map(read), expected);
    const policy = read('naus.json');
    write('naus.json', policy.replace('pride', 'trial'));
    run('release policy edit', ['Validate tarball'], 2);
    write('naus.json', policy);
    write(test, originalTest.replace("it('", `it('trial ${i}: `));
    run('test edit', ['Validate tarball'], 2);
    write(
      src,
      originalSource
        .replace('return {', 'const ok = true;\n  return {')
        .replace('ok: true,', 'ok,'),
    );
    run('source edit', [], 3);
    assert.notEqual(read('dist/index.js.map'), expected[1]);
    write(src, originalSource);
    write(
      test,
      originalTest.replace('expect(output.data).toBe(3);', 'expect(output.data).toBe(4);'),
    );
    run('broken test');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
