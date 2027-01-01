/**
 * The intelligence routes' view of the graph at one ref, over a reader that
 * counts the store's listings (GitHub issue #422): at a commit a type is
 * listed once for every request at it; on a branch, and at another commit,
 * it is listed again. Needs no store.
 */
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { DocumentReader, Ref, TerminusDocument } from '../store';
import { Graph } from './graph';

const DOCS: TerminusDocument[] = [
  { '@id': 'ModuleObjective/a', '@type': 'ModuleObjective', module: 'Module/m1', references: 'LearningObjective/o1', role: 'Primary' },
  { '@id': 'ModuleObjective/b', '@type': 'ModuleObjective', module: 'Module/m2', references: 'LearningObjective/o2', role: 'Primary' },
  { '@id': 'ModuleObjective/c', '@type': 'ModuleObjective', module: 'Module/m1', references: 'LearningObjective/o2', role: 'Supporting' },
];

/** A reader over DOCS at `ref`, recording each listing as `type template`; `fail` rejects the next listings. */
function reader(ref: Ref, log: string[], fail = { next: 0 }): DocumentReader {
  const unused = () => Promise.reject(new Error('not used by these tests'));
  return {
    ref,
    at: (other) => reader(other, log, fail),
    queryDocuments: async (type, template) => {
      log.push(`${type} ${JSON.stringify(template)}`);
      if (fail.next > 0) {
        fail.next--;
        throw new Error('the store did not answer');
      }
      const documents = DOCS.filter((d) => d['@type'] === type && Object.entries(template).every(([k, v]) => d[k] === v));
      return { documents: structuredClone(documents), commit: 'commit' in ref ? ref.commit : 'head' };
    },
    getDocument: unused,
    getDocuments: unused,
    allDocuments: unused,
    getSchema: unused,
    getCommit: unused,
  };
}

/** A commit id no other test uses, since the kept lists belong to the process. */
const freshCommit = () => randomUUID().replaceAll('-', '');

describe('Graph at a commit', () => {
  it('lists a type once for every request at that commit, and again at another', async () => {
    const log: string[] = [];
    const commit = freshCommit();
    expect(await new Graph(reader({ commit }, log), commit).list('ModuleObjective')).toHaveLength(3);
    expect(await new Graph(reader({ commit }, log), commit).list('ModuleObjective')).toHaveLength(3);
    expect(log).toEqual(['ModuleObjective {}']);
    // The control: another commit is another read.
    const other = freshCommit();
    await new Graph(reader({ commit: other }, log), other).list('ModuleObjective');
    expect(log).toEqual(['ModuleObjective {}', 'ModuleObjective {}']);
  });

  it('answers a required reference from the kept list, for every id', async () => {
    const log: string[] = [];
    const commit = freshCommit();
    const first = new Graph(reader({ commit }, log), commit);
    expect((await first.where('ModuleObjective', 'references', 'LearningObjective/o2')).map((d) => d['@id'])).toEqual([
      'ModuleObjective/b',
      'ModuleObjective/c',
    ]);
    const second = new Graph(reader({ commit }, log), commit);
    expect((await second.where('ModuleObjective', 'references', 'LearningObjective/o1')).map((d) => d['@id'])).toEqual(['ModuleObjective/a']);
    expect(await second.where('ModuleObjective', 'module', 'Module/none')).toEqual([]);
    expect(log).toEqual(['ModuleObjective {}']);
  });

  it('does not keep a failed read', async () => {
    const log: string[] = [];
    const commit = freshCommit();
    await expect(new Graph(reader({ commit }, log, { next: 1 }), commit).list('ModuleObjective')).rejects.toThrow('did not answer');
    expect(await new Graph(reader({ commit }, log), commit).list('ModuleObjective')).toHaveLength(3);
    expect(log).toHaveLength(2);
  });

  it('gives each caller its own array, of documents no caller can change', async () => {
    const log: string[] = [];
    const commit = freshCommit();
    const listed = await new Graph(reader({ commit }, log), commit).list('ModuleObjective');
    listed.reverse();
    const again = await new Graph(reader({ commit }, log), commit).list('ModuleObjective');
    expect(again.map((d) => d['@id'])).toEqual(['ModuleObjective/a', 'ModuleObjective/b', 'ModuleObjective/c']);
    expect(() => {
      again[0]!.role = 'Supporting';
    }).toThrow(TypeError);
    expect(again[0]!.role).toBe('Primary');
  });

  it('names its commit as the ETag when the list was kept', async () => {
    const log: string[] = [];
    const commit = freshCommit();
    await new Graph(reader({ commit }, log), commit).list('ModuleObjective');
    const later = new Graph(reader({ commit }, log));
    await later.list('ModuleObjective');
    expect(later.commit).toBe(commit);
  });
});

describe('Graph on a branch', () => {
  it('keeps nothing across requests, and lets the store filter a required reference', async () => {
    const log: string[] = [];
    await new Graph(reader({ branch: 'main' }, log)).list('ModuleObjective');
    await new Graph(reader({ branch: 'main' }, log)).list('ModuleObjective');
    const found = await new Graph(reader({ branch: 'main' }, log)).where('ModuleObjective', 'references', 'LearningObjective/o1');
    expect(found.map((d) => d['@id'])).toEqual(['ModuleObjective/a']);
    expect(log).toEqual(['ModuleObjective {}', 'ModuleObjective {}', 'ModuleObjective {"references":"LearningObjective/o1"}']);
  });
});
