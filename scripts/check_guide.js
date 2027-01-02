#!/usr/bin/env node
// Holds the user guide (docs/guide/) to what the Pages site can serve.
//
// The guide is served by the repository's Pages site, a legacy Jekyll build of docs/ on
// main (the guide's index.md says so in its comment for maintainers). That build has no
// check of its own: a link to a page that was renamed, or to a heading that was reworded,
// is published as it is and fails only for the reader. So this fails when a page of the
// guide, docs/desktop-program.md (whose old headings point into it) or docs/index.md (the site's front page):
//   - links to a file that does not exist;
//   - links to a heading that the page linked to does not have, by the id Jekyll's
//     Markdown parser gives it (kramdown's GFM ids, below);
//   - links outside docs/ by a relative path, which the Pages site does not serve (link to
//     the file on GitHub instead);
//   - holds `{{` or `{%` anywhere, code spans and fences included: Jekyll runs Liquid over the whole page
//     before the Markdown is converted, so code protects nothing, and the text would break or vanish.
// Addresses on the web are not fetched: the check runs offline, on every push.
//
//   node scripts/check_guide.js           the check
//   node --test scripts/check_guide.test.js   its tests
//
// No dependencies; Node 22.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, normalize, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const GUIDE = 'docs/guide';
export const ALSO = ['docs/desktop-program.md', 'docs/index.md'];
const SERVED = 'docs';

// The id kramdown's GFM parser gives a heading, as the Pages site's Jekyll 3.10 renders it
// (kramdown-parser-gfm, generate_gfm_header_id): lower case, every character that is not a
// letter, a digit, an underscore, a hyphen, a space or a tab removed, spaces and tabs made
// hyphens, and a repeated id numbered from 1. Checked against a local render of docs/ by the
// github-pages gem on 2027-01-01.
export function headingIds(source) {
  const ids = [];
  const seen = new Map();
  for (const { text } of headings(source)) {
    const base = text.toLowerCase().replace(/[^\p{L}\p{N}\p{M}_\- \t]/gu, '').replace(/[ \t]/g, '-');
    const count = seen.get(base) ?? -1;
    seen.set(base, count + 1);
    ids.push(count + 1 > 0 ? `${base}-${count + 1}` : base);
  }
  return ids;
}

function headings(source) {
  const found = [];
  let fence = null;
  for (const line of source.split('\n')) {
    const opening = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      if (opening && opening[1][0] === fence[0]) fence = null;
      continue;
    }
    if (opening) {
      fence = opening[1];
      continue;
    }
    const heading = line.match(/^#{1,6}\s+(.*?)\s*#*\s*$/);
    if (heading) found.push({ text: heading[1] });
  }
  return found;
}

// The links of one page outside code, each with its line.
export function links(source) {
  const found = [];
  let fence = null;
  source.split('\n').forEach((line, index) => {
    const opening = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      if (opening && opening[1][0] === fence[0]) fence = null;
      return;
    }
    if (opening) {
      fence = opening[1];
      return;
    }
    const prose = line.replace(/(`+)[^`]*?\1/g, (code) => ' '.repeat(code.length));
    for (const match of prose.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) found.push({ line: index + 1, target: match[1] });
  });
  return found;
}

// The problems of the pages given, as `file:line  what`. `read(path)` returns a file's text
// or undefined when there is none; every path is from the repository's root, with `/`.
export function checkGuide(files, read) {
  const problems = [];
  for (const file of files) {
    const source = read(file);
    source.split('\n').forEach((line, index) => {
      if (/\{\{|\{%/.test(line)) problems.push(`${file}:${index + 1}  holds "{{" or "{%", which Jekyll reads as Liquid even in code; reword it`);
    });
    for (const { line, target } of links(source)) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
      const [path, anchor] = target.split('#');
      const resolved = path ? normalize(join(dirname(file), decodeURI(path))).split(sep).join('/') : file;
      if (resolved !== SERVED && !resolved.startsWith(`${SERVED}/`)) {
        problems.push(`${file}:${line}  links to ${target}, outside ${SERVED}/, which the Pages site does not serve; link to the file on GitHub`);
        continue;
      }
      const text = read(resolved);
      if (text === undefined) {
        problems.push(`${file}:${line}  links to ${target}: there is no ${resolved}`);
        continue;
      }
      if (anchor && resolved.endsWith('.md') && !headingIds(text).includes(anchor)) {
        problems.push(`${file}:${line}  links to ${target}: ${resolved} has no heading with the id "${anchor}"`);
      }
    }
  }
  return problems;
}

function guideFiles() {
  return readdirSync(join(root, GUIDE), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => relative(root, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .sort();
}

function main() {
  const read = (path) => {
    const full = join(root, path);
    if (!existsSync(full)) return undefined;
    try {
      return readFileSync(full, 'utf8');
    } catch {
      return ''; // a folder: it exists, and has no headings
    }
  };
  const files = [...guideFiles(), ...ALSO];
  const problems = checkGuide(files, read);
  if (problems.length) {
    console.error(`FAIL  ${problems.length} ${problems.length === 1 ? 'problem' : 'problems'} in the user guide:`);
    for (const problem of problems) console.error(`      ${problem}`);
    process.exit(1);
  }
  const count = files.reduce((sum, file) => sum + links(read(file)).length, 0);
  console.log(`ok    The user guide's ${files.length} pages and their ${count} links resolve on the Pages site (${GUIDE}/, ${ALSO.join(', ')}).`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) main();
