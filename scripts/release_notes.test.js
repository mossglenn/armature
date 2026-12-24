// The release's reading of its own files and tags (scripts/release_notes.js). Run in CI's app job:
//   node --test scripts/release_notes.test.js
// No dependencies; Node 22 or later.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compatibleDesktop, notes, readTag, readValues } from './release_notes.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILES = ['app/package.json', 'app/lib/api/version.ts', 'docker/docker-compose.yml'];

/** A copy of the three files the release reads, one of them changed by `edit`. */
function copyWith(file, edit) {
  const base = mkdtempSync(join(tmpdir(), 'release-notes-'));
  for (const each of FILES) cpSync(join(root, each), join(base, each), { recursive: true });
  writeFileSync(join(base, file), edit(readFileSync(join(base, file), 'utf8')));
  return base;
}

test("the repository's own files give all three values", () => {
  const { version, revision, terminusdb } = readValues();
  assert.match(version, /^\d+\.\d+\.\d+$/);
  assert.match(revision, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(terminusdb, /^v\d+\.\d+\.\d+$/);
});

// The control for the three refusals below: the copy itself reads, so a refusal is the edit's doing.
test('an unchanged copy reads as the repository does', () => {
  const base = copyWith('app/package.json', (text) => text);
  try {
    assert.deepEqual(readValues(base), readValues());
  } finally {
    rmSync(base, { recursive: true });
  }
});

for (const [file, edit, message] of [
  ['app/package.json', (text) => text.replace(/"version": "[^"]*"/, '"version": "0.3"'), /not <major>\.<minor>\.<patch>/],
  ['app/lib/api/version.ts', (text) => text.replace('export const REVISIONS = [', 'export const REVISIONS: string[] = ['), /expected one REVISIONS list, found 0/],
  ['docker/docker-compose.yml', (text) => text.replace(/terminusdb-server:v[\d.]+/, 'terminusdb-server:latest'), /expected one TerminusDB image, found 0/],
]) {
  test(`a ${file} it can no longer read fails the run`, () => {
    const base = copyWith(file, edit);
    try {
      assert.throws(() => readValues(base), message);
    } finally {
      rmSync(base, { recursive: true });
    }
  });
}

test("a release tag names the version and takes the version's line too", () => {
  assert.deepEqual(readTag('v0.3.0', '0.3.0'), { kind: 'release', title: 'Armature 0.3.0', imageTags: ['0.3.0', '0.3'] });
  assert.deepEqual(readTag('v1.2.10', '1.2.10').imageTags, ['1.2.10', '1.2']);
});

test('a rehearsal tag takes its own name only', () => {
  assert.deepEqual(readTag('v0.3.0-rehearsal.1', '0.3.0'), { kind: 'rehearsal', title: 'Armature 0.3.0-rehearsal.1', imageTags: ['0.3.0-rehearsal.1'] });
});

test('a tag that does not name the version is refused', () => {
  for (const tag of ['v0.3.1', 'v0.3', '0.3.0', 'v0.3.0-rc.1', 'v0.2.0-rehearsal.1', 'v0.3.0-rehearsal.', 'desktop-v0.3.0']) {
    assert.throws(() => readTag(tag, '0.3.0'), /does not name Armature's version/, tag);
  }
});

test('the compatible Desktop is the second number until 1.0.0, the first from then on', () => {
  assert.equal(compatibleDesktop('0.3.0'), '0.3.x');
  assert.equal(compatibleDesktop('0.4.2'), '0.4.x');
  assert.equal(compatibleDesktop('1.0.0'), '1.x');
  assert.equal(compatibleDesktop('2.5.1'), '2.x');
});

test('the notes give the revision, the store, the images, the archive and the steps, at the tag', () => {
  const values = { version: '0.3.0', revision: '2026-12-16', terminusdb: 'v12.0.7' };
  const text = notes(values, 'v0.3.0', readTag('v0.3.0', '0.3.0'));
  for (const expected of ['2026-12-16', 'TerminusDB v12.0.7', 'Armature Desktop 0.3.x', 'ghcr.io/mossglenn/armature-hub:0.3.0',
    'ghcr.io/mossglenn/armature-viewer:0.3.0', '`:0.3` names the newest 0.3.x', 'blob/v0.3.0/docs/deployment.md', 'no 0.1 or 0.2',
    '`armature-0.3.0.tar.gz`', '§ "The steps"', '§ "Updating to another release"']) {
    assert.ok(text.includes(expected), expected);
  }
});

test('only 0.3.0 says there was no 0.1 or 0.2, and a rehearsal names no line', () => {
  const values = { version: '0.3.1', revision: '2026-12-16', terminusdb: 'v12.0.7' };
  const text = notes(values, 'v0.3.1-rehearsal.2', readTag('v0.3.1-rehearsal.2', '0.3.1'));
  assert.ok(!text.includes('no 0.1 or 0.2'));
  assert.ok(!text.includes('names the newest'));
  assert.ok(text.includes('armature-hub:0.3.1-rehearsal.2'));
  assert.ok(text.includes('`armature-0.3.1-rehearsal.2.tar.gz`'));
});
