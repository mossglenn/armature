// The user guide's check (scripts/check_guide.js), on pages made here: each problem it
// looks for is planted once, beside a page with none, so an empty answer is seen to mean
// something.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkGuide, headingIds, links } from './check_guide.js';

const pages = {
  'docs/guide/index.md': [
    '# The user guide',
    '',
    '- [Your workspaces](workspaces.md)',
    '- [Pushing](workspaces.md#push-your-commits)',
    '- [Installing](../install-desktop.md)',
    '- [On the web](https://example.org/x.md)',
    '- [This page](#the-user-guide)',
    '',
    'A code span `[not a link](nowhere.md)` is left alone.',
  ].join('\n'),
  'docs/guide/workspaces.md': ['# Your workspaces', '', '## Push your commits', '', '```', '## Not a heading', '```'].join('\n'),
  'docs/install-desktop.md': '# Installing Armature Desktop',
};
const read = (path) => pages[path];

test('a guide whose links all resolve has no problems', () => {
  assert.deepEqual(checkGuide(['docs/guide/index.md', 'docs/guide/workspaces.md'], read), []);
});

test('every planted problem is reported, with its line', () => {
  const broken = {
    ...pages,
    'docs/guide/bad.md': [
      '# Bad',
      '[Gone](gone.md)',
      '[No such heading](workspaces.md#not-a-heading)',
      '[In a fence](workspaces.md#not-a-heading-1)',
      '[The ADR](../../schema/docs/adr/0072-x.md)',
      'Read {{ page.title }} here.',
      'Even in code, `{{ page.title }}` and `{% raw %}` are read.',
      '```',
      '{{ in a fence }}',
      '```',
    ].join('\n'),
  };
  assert.deepEqual(checkGuide(['docs/guide/bad.md'], (path) => broken[path]), [
    'docs/guide/bad.md:6  holds "{{" or "{%", which Jekyll reads as Liquid even in code; reword it',
    'docs/guide/bad.md:7  holds "{{" or "{%", which Jekyll reads as Liquid even in code; reword it',
    'docs/guide/bad.md:9  holds "{{" or "{%", which Jekyll reads as Liquid even in code; reword it',
    'docs/guide/bad.md:2  links to gone.md: there is no docs/guide/gone.md',
    'docs/guide/bad.md:3  links to workspaces.md#not-a-heading: docs/guide/workspaces.md has no heading with the id "not-a-heading"',
    'docs/guide/bad.md:4  links to workspaces.md#not-a-heading-1: docs/guide/workspaces.md has no heading with the id "not-a-heading-1"',
    'docs/guide/bad.md:5  links to ../../schema/docs/adr/0072-x.md, outside docs/, which the Pages site does not serve; link to the file on GitHub',
  ]);
});

test('heading ids are the ones the Pages site renders', () => {
  // From a local render of docs/ with the github-pages gem (Jekyll 3.10, kramdown GFM), 2027-01-01.
  assert.deepEqual(
    headingIds(['# Armature Desktop', '## When a tool sends you here', '## Your tools and the pairing key', '## Checks', '## Checks'].join('\n')),
    ['armature-desktop', 'when-a-tool-sends-you-here', 'your-tools-and-the-pairing-key', 'checks', 'checks-1'],
  );
  assert.deepEqual(headingIds('## `not_linked`: not linked to this computer\n## Update from main, then merge'), [
    'not_linked-not-linked-to-this-computer',
    'update-from-main-then-merge',
  ]);
});

test('links in code are not links', () => {
  assert.deepEqual(links('See `[x](y.md)` and [z](w.md).\n```\n[a](b.md)\n```'), [{ line: 1, target: 'w.md' }]);
});
