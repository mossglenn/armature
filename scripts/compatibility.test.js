// Desktop held to every Armature under its compatibility number (scripts/compatibility.js; ADR-0094
// decision 3; GitHub issue #359). Run in CI's app job:
//   node --test scripts/compatibility.test.js
// No dependencies; Node 22 or later.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compatibilityNumber, desktopProblem, isFirstUnder, readCompatibility, releaseProblem } from './compatibility.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILES = ['scripts/compatibility.json', 'app/lib/api/workspace/remote.ts', 'desktop/src-tauri/tauri.conf.json'];

/** A copy of the three files the check reads, each edit applied to its file. */
function copyWith(edits = {}) {
  const base = mkdtempSync(join(tmpdir(), 'compatibility-'));
  for (const each of FILES) {
    cpSync(join(root, each), join(base, each), { recursive: true });
    if (edits[each]) writeFileSync(join(base, each), edits[each](readFileSync(join(base, each), 'utf8')));
  }
  return base;
}

/** The values read from a copy with these edits, the copy removed. */
function readEdited(edits) {
  const base = copyWith(edits);
  try {
    return readCompatibility(base);
  } finally {
    rmSync(base, { recursive: true });
  }
}

const desktopAt = (version) => (text) => text.replace(/"version": "[^"]*"/, `"version": "${version}"`);
const remoteAt = (revision) => (text) => text.replace(/export const REMOTE_REVISION = '[^']*'/, `export const REMOTE_REVISION = '${revision}'`);
const recordOf = (record) => () => `${JSON.stringify(record, null, 2)}\n`;

test('the number is the second until 1.0.0 and the first from then on', () => {
  assert.equal(compatibilityNumber('0.3.0'), '0.3');
  assert.equal(compatibilityNumber('0.3.12'), '0.3');
  assert.equal(compatibilityNumber('0.10.1'), '0.10');
  assert.equal(compatibilityNumber('1.0.0'), '1');
  assert.equal(compatibilityNumber('1.4.2'), '1');
  assert.equal(compatibilityNumber('0.3.0-rehearsal.2'), '0.3');
  assert.throws(() => compatibilityNumber('0.3'), /not a version/);
});

test('the first release under a number is its .0, and from 1.0.0 its .0.0', () => {
  assert.deepEqual(['0.3.0', '0.4.0', '1.0.0', '2.0.0'].map(isFirstUnder), [true, true, true, true]);
  assert.deepEqual(['0.3.1', '1.0.1', '1.1.0'].map(isFirstUnder), [false, false, false]);
});

test("the repository's own files read, and hold the promise", () => {
  const values = readCompatibility();
  assert.match(values.remoteRevision, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(values.desktopVersion, /^\d+\.\d+\.\d+$/);
  assert.equal(desktopProblem(values), undefined);
});

// The control for every edited copy below: an unchanged copy reads as the repository does.
test('an unchanged copy reads as the repository does', () => {
  assert.deepEqual(readEdited({}), readCompatibility());
});

test('Desktop may rely on the revision the first Armature under its number serves, or an earlier one', () => {
  const record = recordOf({ '0.3': '2026-12-23' });
  for (const revision of ['2026-12-23', '2026-11-20']) {
    const values = readEdited({ [FILES[0]]: record, [FILES[1]]: remoteAt(revision), [FILES[2]]: desktopAt('0.3.4') });
    assert.equal(values.remoteRevision, revision);
    assert.equal(desktopProblem(values), undefined, revision);
  }
});

test('a REMOTE_REVISION newer than that fails, saying to move the number and release both products', () => {
  const values = readEdited({ [FILES[0]]: recordOf({ '0.3': '2026-12-23' }), [FILES[1]]: remoteAt('2026-12-24'), [FILES[2]]: desktopAt('0.3.4') });
  const problem = desktopProblem(values);
  assert.match(problem, /REMOTE_REVISION .* is 2026-12-24, newer than 2026-12-23, the API revision the first Armature 0\.3\.x serves/);
  assert.match(problem, /Armature Desktop 0\.3\.4 would not work with every Armature 0\.3\.x/);
  assert.match(problem, /move the compatibility number: release Armature and Armature Desktop together/);
});

test('from 1.0.0 the first number is the one held', () => {
  const record = recordOf({ '0.3': '2026-12-23', 1: '2027-06-01' });
  const at = (revision) => readEdited({ [FILES[0]]: record, [FILES[1]]: remoteAt(revision), [FILES[2]]: desktopAt('1.7.0') });
  assert.equal(desktopProblem(at('2027-06-01')), undefined);
  assert.match(desktopProblem(at('2027-06-02')), /every Armature 1\.x/);
});

test('a number with no Armature recorded yet has nothing to hold', () => {
  const values = readEdited({ [FILES[0]]: recordOf({ '0.3': '2026-12-23' }), [FILES[1]]: remoteAt('2027-01-15'), [FILES[2]]: desktopAt('0.4.0') });
  assert.equal(desktopProblem(values), undefined);
});

for (const [name, edits, message] of [
  ['a record that is not numbers and revisions', { [FILES[0]]: recordOf({ '0.3.x': '2026-12-23' }) }, /is not a compatibility number and an API revision/],
  ['a remote.ts it can no longer read', { [FILES[1]]: (text) => text.replace('export const REMOTE_REVISION =', 'export const REMOTE_REVISION: string =') }, /expected one REMOTE_REVISION, found 0/],
]) {
  test(`${name} fails the run`, () => {
    assert.throws(() => readEdited(edits), message);
  });
}

test('the first release under a number goes ahead only with the revision it serves recorded', () => {
  assert.equal(releaseProblem({ '0.3': '2026-12-23' }, '0.3.0', '2026-12-23'), undefined);
  assert.match(releaseProblem({}, '0.3.0', '2026-12-23'), /first release under 0\.3, and serves API revision 2026-12-23, but .* has no "0\.3"\. Set "0\.3": "2026-12-23"/);
  assert.match(releaseProblem({ '0.3': '2026-12-23' }, '0.3.0', '2026-12-30'), /records 2026-12-23 for "0\.3"\. Set "0\.3": "2026-12-30"/);
  assert.equal(releaseProblem({ '0.3': '2026-12-23', 1: '2027-06-01' }, '1.0.0', '2027-06-01'), undefined);
  assert.match(releaseProblem({ '0.3': '2026-12-23' }, '1.0.0', '2027-06-01'), /first release under 1,/);
});

test('a later release under the number finds the record, whatever it serves', () => {
  assert.equal(releaseProblem({ '0.3': '2026-12-23' }, '0.3.1', '2027-01-04'), undefined);
  assert.match(releaseProblem({}, '0.3.1', '2027-01-04'), /has no "0\.3", which the first release under it, Armature 0\.3\.0, needed; restore it from the tag v0\.3\.0/);
  assert.match(releaseProblem({}, '1.2.0', '2027-08-01'), /Armature 1\.0\.0, needed; restore it from the tag v1\.0\.0/);
});
