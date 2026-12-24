#!/usr/bin/env node
// The promise of ADR-0094 decision 3, held: every Armature Desktop works with every Armature under the
// same compatibility number (GitHub issue #359). The number is the second of a version until 1.0.0
// and the first from then on, so Desktop 0.3.x and Armature 0.3.x work together, and later Desktop
// 1.x and Armature 1.x.
//
// Desktop relies on an instance serving REMOTE_REVISION (app/lib/api/workspace/remote.ts), the
// oldest API revision its hub asks of one. An instance serves its release's revision and every one
// before it, so the promise holds while REMOTE_REVISION is no newer than the revision the FIRST
// Armature release under Desktop's number serves: that release is the oldest Armature Desktop must
// work with. scripts/compatibility.json records that revision for each number:
//
//   { "0.3": "2026-12-23" }
//
// It is written before the first release under a number, as the revision that release is to serve,
// and that release's check (release_notes.js --tag, in release.yml) refuses to go ahead unless the
// record names exactly the revision it serves; later releases under the number must find it there.
// So the record says what the first release served once it is out, and what it will serve until
// then; a revision added on main before that release makes the release refuse, naming the fix.
//
//   node scripts/compatibility.js --check    Desktop's REMOTE_REVISION against the record (CI's app job)
//
// Desktop's number is read from desktop/src-tauri/tauri.conf.json, the version its release tag is
// checked against. A number with no record has no Armature release to keep to yet (Desktop 0.2.x
// never had one, and decision 4 publishes Armature before Desktop when the number moves), so there is
// nothing to hold. No dependencies; Node 22 or later.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const RECORD = 'scripts/compatibility.json';
const REMOTE = 'app/lib/api/workspace/remote.ts';
const DESKTOP = 'desktop/src-tauri/tauri.conf.json';
const ADR = 'ADR-0094 decisions 3 and 4';

/** The number a version shares with the other product: "0.3" for 0.3.2, "1" for 1.4.0. */
export function compatibilityNumber(version) {
  const parts = /^(\d+)\.(\d+)\.(\d+)/.exec(version ?? '');
  if (!parts) throw new Error(`"${version}" is not a version <major>.<minor>.<patch>`);
  return parts[1] === '0' ? `0.${parts[2]}` : parts[1];
}

/** Whether a version is the first under its number: 0.3.0, or 1.0.0, never 0.3.1 or 1.1.0. */
export function isFirstUnder(version) {
  const [major, minor, patch] = version.split('.').map((part) => Number.parseInt(part, 10));
  return major === 0 ? patch === 0 : minor === 0 && patch === 0;
}

/** The record of each number's first revision, checked for shape. */
export function readRecord(base = root) {
  const record = JSON.parse(readFileSync(join(base, RECORD), 'utf8'));
  for (const [number, revision] of Object.entries(record)) {
    if (!/^(0\.\d+|[1-9]\d*)$/.test(number) || !/^\d{4}-\d{2}-\d{2}$/.test(revision)) {
      throw new Error(`${RECORD}: "${number}": "${revision}" is not a compatibility number and an API revision`);
    }
  }
  return record;
}

/** What the check reads, from the repository's root or, in the tests, a copy of the files. */
export function readCompatibility(base = root) {
  const record = readRecord(base);
  const remote = [...readFileSync(join(base, REMOTE), 'utf8').matchAll(/export const REMOTE_REVISION = '(\d{4}-\d{2}-\d{2})'/g)];
  if (remote.length !== 1) throw new Error(`${REMOTE}: expected one REMOTE_REVISION, found ${remote.length}`);
  const desktop = JSON.parse(readFileSync(join(base, DESKTOP), 'utf8')).version;
  return { record, remoteRevision: remote[0][1], desktopVersion: desktop };
}

/**
 * Desktop held to its number: undefined when the promise holds, else what is wrong and what to do.
 * API revisions are dates, so they compare as strings.
 */
export function desktopProblem({ record, remoteRevision, desktopVersion }) {
  const number = compatibilityNumber(desktopVersion);
  const first = record[number];
  if (first === undefined || remoteRevision <= first) return undefined;
  return (
    `REMOTE_REVISION (${REMOTE}) is ${remoteRevision}, newer than ${first}, the API revision the first Armature ${number}.x ` +
    `serves (${RECORD}), so Armature Desktop ${desktopVersion} would not work with every Armature ${number}.x. ` +
    `Either keep REMOTE_REVISION at ${first} or earlier, or move the compatibility number: release Armature and ` +
    `Armature Desktop together under the next number, Armature first, with its first revision recorded (${ADR}).`
  );
}

/** A release of Armature against the record: undefined when it may go ahead, else why not and the fix. */
export function releaseProblem(record, version, revision) {
  const number = compatibilityNumber(version);
  const recorded = record[number];
  if (isFirstUnder(version)) {
    if (recorded === revision) return undefined;
    return (
      `Armature ${version} is the first release under ${number}, and serves API revision ${revision}, but ${RECORD} ` +
      (recorded === undefined ? `has no "${number}"` : `records ${recorded} for "${number}"`) +
      `. Set "${number}": "${revision}" there in a pull request before tagging: it is the oldest revision every ` +
      `Armature Desktop ${number}.x may rely on (${ADR}).`
    );
  }
  if (recorded !== undefined) return undefined;
  const first = number.startsWith('0.') ? `${number}.0` : `${number}.0.0`;
  return `${RECORD} has no "${number}", which the first release under it, Armature ${first}, needed; restore it from the tag v${first} (${ADR}).`;
}

function main(args) {
  if (!args.includes('--check')) throw new Error('usage: compatibility.js --check');
  const values = readCompatibility();
  const problem = desktopProblem(values);
  if (problem) throw new Error(problem);
  const number = compatibilityNumber(values.desktopVersion);
  const first = values.record[number];
  console.log(
    first === undefined
      ? `ok    Armature Desktop ${values.desktopVersion}: no Armature ${number}.x is recorded, so REMOTE_REVISION (${values.remoteRevision}) has none to keep to`
      : `ok    Armature Desktop ${values.desktopVersion} relies on ${values.remoteRevision}, which every Armature ${number}.x serves (the first serves ${first})`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`FAIL  ${error.message}`);
    process.exit(1);
  }
}
