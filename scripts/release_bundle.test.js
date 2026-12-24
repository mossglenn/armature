// The archive a release carries (scripts/release_bundle.js). Run in CI's app job:
//   node --test scripts/release_bundle.test.js
// Needs git and tar; no dependencies; Node 22 or later.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPOSE, build, list, paths, stamp } from './release_bundle.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const compose = readFileSync(join(root, COMPOSE), 'utf8');

test("the repository's compose file is stamped with the version, every image's default changed", () => {
  const stamped = stamp(compose, '0.3.0');
  assert.equal(stamped.match(/armature-hub:\$\{ARMATURE_VERSION:-0\.3\.0\}/g).length, 2);
  assert.equal(stamped.match(/armature-viewer:\$\{ARMATURE_VERSION:-0\.3\.0\}/g).length, 1);
  assert.ok(!stamped.includes(':-checkout}'));
  // Nothing else moved: the stamped file is the original with the three defaults changed back.
  assert.equal(stamped.replaceAll(':-0.3.0}', ':-checkout}'), compose);
});

test("a rehearsal's version is its images' tag", () => {
  assert.match(stamp(compose, '0.3.0-rehearsal.2'), /armature-hub:\$\{ARMATURE_VERSION:-0\.3\.0-rehearsal\.2\}/);
});

for (const [what, edit, message] of [
  ['a third service built from the hub image', (text) => `${text}\n  extra:\n    image: ghcr.io/mossglenn/armature-hub:\${ARMATURE_VERSION:-checkout}\n`, /expected 2 of .*armature-hub.*found 3/],
  ['a viewer no longer named', (text) => text.replace('image: ghcr.io/mossglenn/armature-viewer:${ARMATURE_VERSION:-checkout}', 'image: armature-viewer'), /expected 1 of .*armature-viewer.*found 0/],
  ['another image left on the checkout tag', (text) => `${text}\n  other:\n    image: ghcr.io/mossglenn/armature-other:\${ARMATURE_VERSION:-checkout}\n`, /is left on a line/],
]) {
  test(`${what} fails the run`, () => {
    assert.throws(() => stamp(edit(compose), '0.3.0'), message);
  });
}

test('a version that is not a release or a rehearsal is refused', () => {
  for (const version of ['0.3', 'v0.3.0', '0.3.0-rc.1', 'checkout', undefined]) {
    assert.throws(() => stamp(compose, version), /not <major>/);
  }
});

test('the archive holds every file it lists, under one folder named for the version, and nothing of the source', () => {
  const out = mkdtempSync(join(tmpdir(), 'release-bundle-test-'));
  try {
    const archive = build('0.3.0', out);
    assert.equal(archive, join(out, 'armature-0.3.0.tar.gz'));
    const tops = new Set(execFileSync('tar', ['-tzf', archive], { encoding: 'utf8' }).split('\n').filter(Boolean).map((line) => line.split('/')[0]));
    assert.deepEqual([...tops], ['armature-0.3.0']);
    const held = list(archive);
    assert.deepEqual(held, paths());
    // The control for the absences below: the listing does see files under docker/ and scripts/.
    for (const present of [COMPOSE, 'docker/Caddyfile', 'docker/caddy/oidc.caddy', 'scripts/load_schema.js', 'schema/schema.json']) {
      assert.ok(held.includes(present), present);
    }
    for (const absent of ['docker/hub.Dockerfile', 'docker/viewer.Dockerfile', 'scripts/release_bundle.js', 'app/package.json']) {
      assert.ok(!held.includes(absent), absent);
    }
    assert.ok(!held.some((path) => path.includes('node_modules')));
    const stamped = execFileSync('tar', ['-xzOf', archive, `armature-0.3.0/${COMPOSE}`], { encoding: 'utf8' });
    assert.equal(stamped, stamp(compose, '0.3.0'));
    const readme = execFileSync('tar', ['-xzOf', archive, 'armature-0.3.0/README.txt'], { encoding: 'utf8' });
    assert.match(readme, /blob\/v0\.3\.0\/docs\/deployment\.md/);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
