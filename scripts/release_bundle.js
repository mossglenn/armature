#!/usr/bin/env node
// The files an Armature instance runs from, as one archive a release carries (ADR-0094, note of
// 2026-12-23; GitHub issue #353). An instance needs no checkout of this repository: the images are
// pulled, and this archive holds what sits beside them, in the repository's own layout so that every
// command in docs/deployment.md runs from its `docker/` folder as it does from a checkout's:
//
//   docker/    the compose file, naming the release's images by version; Caddy's configuration; the
//              start page's and the client sites' folders; the operator service's entrypoint; the
//              rehearsal identity provider's realm
//   scripts/   the operator scripts docs/deployment.md runs through the operator service
//              (wait_for_store.js, load_schema.js, seed_data.js) and the lock their dependencies are
//              installed from
//   schema/    schema.json, which load_schema.js loads and seed_data.js reads
//
// The compose file's one change is its default version: `${ARMATURE_VERSION:-checkout}`, which a
// checkout builds, becomes `${ARMATURE_VERSION:-<version>}`, which an instance pulls. Every name is
// counted, and a count that differs fails the run, so a service added or renamed in the compose file
// is not left building from source in the archive.
//
//   node scripts/release_bundle.js --version <version> --out <folder>   writes armature-<version>.tar.gz
//   node scripts/release_bundle.js --check                              the same, into a folder removed after
//
// The version is the images' tag: the release's (0.3.0) or a rehearsal's (0.3.0-rehearsal.2), the first
// of release_notes.js's image tags. The workflow is .github/workflows/release.yml; CI's app job runs
// --check and the tests (scripts/release_bundle.test.js) on every push. Needs git and tar; no dependencies.

import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { REGISTRY, REPOSITORY } from './release_notes.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Folders whose tracked files all go in. */
export const FOLDERS = ['docker/caddy', 'docker/rehearsal', 'docker/sites', 'docker/start'];

/** Single files, besides the compose file, which is stamped. */
export const FILES = [
  'LICENSE',
  'docker/Caddyfile',
  'docker/operator-entrypoint.sh',
  'scripts/package.json',
  'scripts/package-lock.json',
  'scripts/wait_for_store.js',
  'scripts/load_schema.js',
  'scripts/seed_data.js',
  'schema/schema.json',
];

export const COMPOSE = 'docker/docker-compose.yml';

/** The images the compose file names by version: the hub's twice (the hub and a workspace hub), the viewer's once. */
export const IMAGE_LINES = {
  [`${REGISTRY}/armature-hub`]: 2,
  [`${REGISTRY}/armature-viewer`]: 1,
};

const CHECKOUT = '${ARMATURE_VERSION:-checkout}';

export function checkVersion(version) {
  if (!/^\d+\.\d+\.\d+(-rehearsal\.\d+)?$/.test(version ?? '')) {
    throw new Error(`The version is "${version}", not <major>.<minor>.<patch> or <major>.<minor>.<patch>-rehearsal.<n>`);
  }
}

/** The compose file with the release's version as its images' default; throws if a name is not where it should be. */
export function stamp(text, version) {
  checkVersion(version);
  let out = text;
  for (const [image, expected] of Object.entries(IMAGE_LINES)) {
    const line = `image: ${image}:${CHECKOUT}`;
    const found = out.split(line).length - 1;
    if (found !== expected) {
      throw new Error(`${COMPOSE}: expected ${expected} of "${line}", found ${found}`);
    }
    out = out.split(line).join(`image: ${image}:\${ARMATURE_VERSION:-${version}}`);
  }
  if (out.includes(CHECKOUT)) {
    throw new Error(`${COMPOSE}: "${CHECKOUT}" is left on a line the archive would build from source`);
  }
  return out;
}

/** The top of the archive: what it is, and where the steps are. */
export function readme(version) {
  const tag = `v${version}`;
  return [
    `Armature ${version}: the files an instance runs from, beside its two images`,
    `(${REGISTRY}/armature-hub:${version} and ${REGISTRY}/armature-viewer:${version}, which docker/docker-compose.yml names).`,
    '',
    'The steps to install and to update are in the deployment guide, at this release:',
    `https://github.com/${REPOSITORY}/blob/${tag}/docs/deployment.md`,
    '',
    'Every command there runs in docker/. Put the instance\'s settings in docker/.env.',
    '',
  ].join('\n');
}

/** Every path the archive holds, relative to its top folder, the compose file and README included. */
export function paths(base = root) {
  const tracked = execFileSync('git', ['ls-files', '-z', '--', ...FOLDERS], { cwd: base, encoding: 'utf8' })
    .split('\0')
    .filter(Boolean);
  for (const folder of FOLDERS) {
    if (!tracked.some((path) => path.startsWith(`${folder}/`))) throw new Error(`${folder}: no tracked files`);
  }
  return ['README.txt', COMPOSE, ...FILES, ...tracked].sort();
}

/** Writes armature-<version>.tar.gz into `out` and returns its path. */
export function build(version, out, base = root) {
  checkVersion(version);
  const name = `armature-${version}`;
  const staging = mkdtempSync(join(tmpdir(), 'release-bundle-'));
  try {
    const top = join(staging, name);
    for (const path of paths(base)) {
      if (path === 'README.txt' || path === COMPOSE) continue;
      mkdirSync(dirname(join(top, path)), { recursive: true });
      cpSync(join(base, path), join(top, path));
    }
    mkdirSync(join(top, 'docker'), { recursive: true });
    writeFileSync(join(top, COMPOSE), stamp(readFileSync(join(base, COMPOSE), 'utf8'), version));
    writeFileSync(join(top, 'README.txt'), readme(version));
    mkdirSync(out, { recursive: true });
    const archive = join(out, `${name}.tar.gz`);
    // COPYFILE_DISABLE keeps macOS's tar from adding its ._ files when the archive is built on a Mac.
    execFileSync('tar', ['-czf', archive, '-C', staging, name], { env: { ...process.env, COPYFILE_DISABLE: '1' } });
    return archive;
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

/** The archive's listing, files only, each relative to its top folder. */
export function list(archive) {
  return execFileSync('tar', ['-tzf', archive], { encoding: 'utf8' })
    .split('\n')
    .filter((line) => line && !line.endsWith('/'))
    .map((line) => line.replace(/^[^/]+\//, ''))
    .sort();
}

function main(args) {
  if (args.includes('--check')) {
    const out = mkdtempSync(join(tmpdir(), 'release-bundle-check-'));
    try {
      const archive = build('0.0.0', out);
      const held = list(archive);
      const expected = paths();
      if (JSON.stringify(held) !== JSON.stringify(expected)) {
        throw new Error(`the archive holds ${held.length} files, ${expected.length} expected`);
      }
      console.log(`ok    the archive: ${held.length} files, its compose file naming version 0.0.0`);
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
    return;
  }
  const version = args[args.indexOf('--version') + 1];
  const out = args[args.indexOf('--out') + 1];
  if (!args.includes('--version') || !version || !args.includes('--out') || !out) {
    throw new Error('usage: release_bundle.js --check | --version <version> --out <folder>');
  }
  const archive = build(version, out);
  console.log(`${archive}: ${list(archive).length} files`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`FAIL  ${error.message}`);
    process.exit(1);
  }
}
