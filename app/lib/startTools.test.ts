/** The start page's list (docker/start/tools.json): the page is public, so what an entry may hold is the rule under test. */
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseTools, startTools } from './startTools';

const review = { name: 'Item review', about: 'Review assessment items.', where: 'web', link: 'https://review.example.org' };
const lint = { name: 'Lint', about: 'Checks a design against its rules.', where: 'computer', link: 'https://tools.example.org/lint' };
const one = (change: Record<string, unknown>) => parseTools(JSON.stringify([{ ...review, ...change }]));

describe('parseTools', () => {
  it('reads the entries in the order of the file', () => {
    expect(parseTools(JSON.stringify([lint, review]))).toEqual({ tools: [lint, review], problems: [] });
  });

  it('takes no command and no key: an entry with any other field is not shown', () => {
    for (const extra of [{ command: ['/usr/local/bin/tool'] }, { pairingKey: 'abc' }]) {
      const read = one(extra);
      expect(read.tools).toEqual([]);
      expect(read.problems[0]).toContain(Object.keys(extra)[0]);
    }
  });

  it('links only to web addresses, and to none that carries a password', () => {
    for (const link of ['javascript:alert(1)', 'armature://connect?remote=x', 'file:///etc/passwd', 'data:text/html,x', '/modules', 'https://me:secret@example.org']) {
      expect(one({ link }).tools, link).toEqual([]);
    }
    expect(one({ link: 'http://localhost:4000' }).tools).toHaveLength(1);
  });

  it('hides a bad entry alone, and says which it is', () => {
    const read = parseTools(JSON.stringify([review, { ...lint, where: 'laptop' }, lint]));
    expect(read.tools).toEqual([review, lint]);
    expect(read.problems).toHaveLength(1);
    expect(read.problems[0]).toMatch(/^tool 2: where/);
  });

  it('says when the file is no list', () => {
    expect(parseTools('[,').problems[0]).toContain('not JSON');
    expect(parseTools('{}').problems[0]).toContain('a list of tools');
  });
});

describe('startTools', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'armature-start-'));
  });
  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(dir, { recursive: true, force: true });
  });

  it('is an empty list, and no problem, without the setting or without the file', async () => {
    expect(await startTools('')).toEqual({ tools: [], problems: [] });
    expect(await startTools(join(dir, 'tools.json'))).toEqual({ tools: [], problems: [] });
  });

  it('shows a change at the next request, and logs a problem once', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const file = join(dir, 'tools.json');
    await writeFile(file, '[');
    expect((await startTools(file)).problems).toHaveLength(1);
    await startTools(file);
    expect(log).toHaveBeenCalledTimes(1);
    await writeFile(file, JSON.stringify([review]));
    expect((await startTools(file)).tools).toEqual([review]);
  });
});
