#!/usr/bin/env node
// Armature's release, read from the files that hold it (ADR-0094 decisions 3, 5 and 8; GitHub issue #352).
//
// Armature's version lives in one place, app/package.json. A release is a tag `v<version>` naming it;
// a rehearsal is `v<version>-rehearsal.<n>`. The release's notes give the API revision the hub serves
// (the first of REVISIONS in app/lib/api/version.ts), the TerminusDB version it is tested on (the
// store's image in docker/docker-compose.yml), the archive to install from (release_bundle.js) and
// where the steps to install and update are. A tag is also refused when scripts/compatibility.json
// does not record the revision the first release under its compatibility number serves
// (compatibility.js). Each value is read
// from its own file, so nothing here repeats one, and a value that cannot be read fails the run
// rather than leaving a gap in the notes: CI's app job runs `--check` on every push, so a change to
// one of those files that this script no longer reads turns `main` red, not the next release.
//
//   node scripts/release_notes.js --check                     the values, or why one is missing
//   node scripts/release_notes.js --tag <tag> --notes <file>  the tag checked, the draft's notes written;
//                                                             with GITHUB_OUTPUT set, the outputs too
//
// The workflow is .github/workflows/release.yml. No dependencies; Node 22 or later.

import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { compatibilityNumber, readRecord, releaseProblem } from './compatibility.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const REPOSITORY = 'mossglenn/armature';
export const REGISTRY = 'ghcr.io/mossglenn';
export const IMAGES = ['armature-hub', 'armature-viewer'];

/** One value from one file, or an error naming the file and what was looked for. */
function readOne(base, file, pattern, what) {
  const text = readFileSync(join(base, file), 'utf8');
  const found = [...text.matchAll(pattern)];
  if (found.length !== 1) {
    throw new Error(`${file}: expected one ${what}, found ${found.length}`);
  }
  return found[0][1];
}

/** The three values, from the repository's root or, in the tests, a copy of the three files. */
export function readValues(base = root) {
  const version = JSON.parse(readFileSync(join(base, 'app/package.json'), 'utf8')).version;
  if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) {
    throw new Error(`app/package.json: the version is "${version}", not <major>.<minor>.<patch>`);
  }
  const revision = readOne(base, 'app/lib/api/version.ts', /export const REVISIONS = \['(\d{4}-\d{2}-\d{2})'/g, 'REVISIONS list');
  const terminusdb = readOne(base, 'docker/docker-compose.yml', /image: terminusdb\/terminusdb-server:(v\d+\.\d+\.\d+)\s*$/gm, 'TerminusDB image');
  return { version, revision, terminusdb };
}

/**
 * What a tag asks for, against the version app/package.json holds. A release's images take the
 * version and the line it belongs to (0.3 for 0.3.0), so `:0.3` names the newest 0.3.x; a
 * rehearsal's take its own tag only, so no line ever names a rehearsal.
 */
export function readTag(tag, version) {
  const [major, minor] = version.split('.');
  if (tag === `v${version}`) {
    return { kind: 'release', title: `Armature ${version}`, imageTags: [version, `${major}.${minor}`] };
  }
  const rehearsal = tag.match(/^v(\d+\.\d+\.\d+)-rehearsal\.(\d+)$/);
  if (rehearsal && rehearsal[1] === version) {
    const name = tag.slice(1);
    return { kind: 'rehearsal', title: `Armature ${name}`, imageTags: [name] };
  }
  throw new Error(`The tag ${tag} does not name Armature's version, ${version} (v${version}, or v${version}-rehearsal.<n> for a rehearsal)`);
}

/**
 * The number Armature and Armature Desktop share, which says they work together (ADR-0094
 * decision 3): the second until 1.0.0, the first from then on.
 */
export function compatibleDesktop(version) {
  return `${compatibilityNumber(version)}.x`;
}

export function notes({ version, revision, terminusdb }, tag, { imageTags }) {
  const at = (path) => `https://github.com/${REPOSITORY}/blob/${tag}/${path}`;
  const lines = [
    `Armature, the server product: the hub with its store, the viewer and the operator tools ([ADR-0094](${at('schema/docs/adr/0094-product-names-and-release-lines.md')})).`,
    '',
  ];
  if (version === '0.3.0') {
    lines.push(
      "This is Armature's first release. There was no 0.1 or 0.2: the number matches Armature Desktop's, so that Desktop 0.3.x and Armature 0.3.x are known to work together.",
      '',
    );
  }
  lines.push(
    '| | |',
    '|---|---|',
    `| API revision | ${revision} ([what each revision changed](${at('docs/client-changes.md')})) |`,
    `| Tested on | TerminusDB ${terminusdb} |`,
    `| Works with | Armature Desktop ${compatibleDesktop(version)} |`,
    '',
    'The images, each for `linux/amd64` and `linux/arm64`:',
    '',
    ...IMAGES.map((image) => `- \`${REGISTRY}/${image}:${imageTags[0]}\``),
    '',
  );
  if (imageTags.length > 1) {
    lines.push(`\`:${imageTags[1]}\` names the newest ${imageTags[1]}.x.`, '');
  }
  // The archive's name is release_bundle.js's, by the images' tag.
  lines.push(
    `**To install,** download \`armature-${imageTags[0]}.tar.gz\` below, which holds the compose file naming these images and the files beside it, and follow [the deployment guide](${at('docs/deployment.md')}), § "The steps". No checkout of the repository is needed.`,
    '',
    `**To update an instance,** follow the same guide, § "Updating to another release", and each "Updating to revision" paragraph after the revision the instance serves now, in order: a revision that adds to the schema has the schema loaded before the hub is updated.`,
    '',
  );
  return lines.join('\n');
}

function main(args) {
  const values = readValues();
  if (args.includes('--check')) {
    const { version, revision, terminusdb } = values;
    console.log(`ok    Armature ${version}, API revision ${revision}, TerminusDB ${terminusdb}`);
    return;
  }
  const tag = args[args.indexOf('--tag') + 1];
  const file = args[args.indexOf('--notes') + 1];
  if (!args.includes('--tag') || !tag || !args.includes('--notes') || !file) {
    throw new Error('usage: release_notes.js --check | --tag <tag> --notes <file>');
  }
  const asked = readTag(tag, values.version);
  // The first release under a compatibility number records the revision it serves, the oldest every
  // Desktop under the number may rely on (scripts/compatibility.js; GitHub issue #359). Read at a tag
  // only: app/package.json keeps a released version while main adds revisions, so --check cannot.
  const problem = releaseProblem(readRecord(), values.version, values.revision);
  if (problem) throw new Error(problem);
  writeFileSync(file, notes(values, tag, asked));
  console.log(`${asked.title}: images ${asked.imageTags.join(', ')}; notes in ${file}`);
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, [
      `version=${values.version}`,
      `kind=${asked.kind}`,
      `title=${asked.title}`,
      `image-tags=${asked.imageTags.join(' ')}`,
      '',
    ].join('\n'));
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`FAIL  ${error.message}`);
    process.exit(1);
  }
}
