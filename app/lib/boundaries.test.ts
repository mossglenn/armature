import { readdirSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

/**
 * What each part of this package may import (ADR-0094 decision 2, note of 2026-12-22;
 * app/README.md, "The parts and the products"). The parts ship in different products, and a
 * bundle carries whatever its entry reaches, so a page that imported the hub would put the hub in
 * the viewer's image with no error anywhere; ESLint runs only Next's presets. Two rules:
 *
 *   The hub is the base. Its modules, lib/api/ but its tests, import only one another and
 *   packages, never next, react or react-dom: both products carry it, and it serves no page.
 *
 *   The viewer is a client. Nothing a page reaches is in lib/api/, lib/desktop/ or
 *   lib/operator/: a page reaches the hub over HTTP through lib/viewer.ts, as any tool does.
 *
 * A file's imports are read by TypeScript's own scanner, which sees every form and skips comments
 * and strings; the first test holds it to that. Each rule is run on a planted tree that breaks it
 * before it is run on this one, so a rule that has stopped looking fails instead of passing.
 */

/** The files by their path from app/, with `/` between folders on every system, and a file's source. */
interface Tree {
  files: ReadonlySet<string>;
  read(file: string): string;
}

/** Folders that hold no source: installed packages, and what the builds and the browser test write. */
const NOT_SOURCE = new Set(['node_modules', '.next', 'dist', 'test-results', 'playwright-report']);

function onDisk(root: string): Tree {
  const walk = (dir: string): string[] =>
    readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
      const path = dir ? `${dir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) return NOT_SOURCE.has(entry.name) ? [] : walk(path);
      return entry.isFile() ? [path] : [];
    });
  return { files: new Set(walk('')), read: (file) => readFileSync(join(root, file), 'utf8') };
}

/** A tree held in memory, for the planted violations. */
const planted = (sources: Record<string, string>): Tree => ({ files: new Set(Object.keys(sources)), read: (file) => sources[file] });

const CODE = /\.(?:ts|tsx|mts|js|mjs)$/;
const isTest = (file: string): boolean => /\.test\.tsx?$/.test(file);

/** Every module a source names, in order: `import`, `export … from`, `import()` and `require()`. */
const importsOf = (source: string): string[] => ts.preProcessFile(source, true, true).importedFiles.map((f) => f.fileName);

/**
 * The file an import names, relative or under `@/`, the alias for app/ (tsconfig.json); undefined
 * for a package. One that names no file fails the test, since a rule cannot judge what it cannot find.
 */
function resolve(tree: Tree, from: string, specifier: string): string | undefined {
  let base: string;
  if (specifier.startsWith('@/')) base = specifier.slice(2);
  else if (specifier.startsWith('.')) base = posix.join(posix.dirname(from), specifier);
  else return undefined;
  const found = ['', '.ts', '.tsx', '.mts', '.js', '.mjs', '/index.ts', '/index.tsx'].map((end) => base + end).find((path) => tree.files.has(path));
  if (!found) throw new Error(`${from} imports ${specifier}, which names no file here`);
  return found;
}

const HUB = 'lib/api/';
const VIEWER_FRAMEWORKS = /^(?:next|react|react-dom)(?:\/|$)/;

/** The hub's modules, its tests aside: a test may use what the hub may not, such as the operator's cleanup. */
const hubModules = (tree: Tree): string[] => [...tree.files].filter((f) => f.startsWith(HUB) && CODE.test(f) && !isTest(f));

/** Each import of a hub module that leaves the hub or names the viewer's frameworks. */
function hubLeaks(tree: Tree): string[] {
  return hubModules(tree).flatMap((file) =>
    importsOf(tree.read(file))
      .filter((specifier) => {
        const target = resolve(tree, file, specifier);
        return target === undefined ? VIEWER_FRAMEWORKS.test(specifier) : !target.startsWith(HUB);
      })
      .map((specifier) => `${file} imports ${specifier}`)
  );
}

const NOT_FOR_PAGES = /^lib\/(?:api|desktop|operator)\//;

/**
 * Every file the pages reach (app/app/, Next's App Router), each with the file that first imported
 * it, and each reached file the rule refuses, as the chain of imports that leads to it from a page.
 * A refused file is not walked: the leak is where a page first crosses into it, once, and what the
 * refused part imports in turn is its own business.
 */
function pagesReach(tree: Tree): { reached: Map<string, string | undefined>; leaks: string[] } {
  const queue = [...tree.files].filter((f) => f.startsWith('app/') && CODE.test(f));
  const reached = new Map<string, string | undefined>(queue.map((page) => [page, undefined]));
  for (let file = queue.shift(); file !== undefined; file = queue.shift()) {
    if (!CODE.test(file)) continue;
    for (const specifier of importsOf(tree.read(file))) {
      const target = resolve(tree, file, specifier);
      if (target !== undefined && !reached.has(target)) {
        reached.set(target, file);
        if (!NOT_FOR_PAGES.test(target)) queue.push(target);
      }
    }
  }
  const chain = (file: string): string => {
    const links = [file];
    for (let by = reached.get(file); by !== undefined; by = reached.get(by)) links.unshift(by);
    return links.join(' → ');
  };
  return { reached, leaks: [...reached.keys()].filter((f) => NOT_FOR_PAGES.test(f)).map(chain) };
}

const tree = onDisk(join(__dirname, '..'));

describe('what each part may import (ADR-0094 decision 2, note of 2026-12-22)', () => {
  it('reads every form of import, and none in a comment or a string', () => {
    const source = [
      "import type { A } from 'type-only';",
      "export * from 're-exported';",
      "import 'for-its-effect';",
      'import {',
      '  b,',
      "} from 'over-lines';",
      "const c = await import('dynamic');",
      "const d = require('required');",
      "// import e from 'in-a-comment';",
      "/* import f from 'in-a-block'; */",
      'const g = "import h from \'in-a-string\'";',
    ].join('\n');
    expect(importsOf(source)).toEqual(['type-only', 're-exported', 'for-its-effect', 'over-lines', 'dynamic', 'required']);
  });

  it("the hub imports only itself and packages, never the viewer's frameworks", () => {
    // A planted hub: the loop this rule ended (ADR-0062, note of 2026-12-22), both frameworks, a test
    // using the operator's cleanup, which may, and the kinds of import a module of the hub may make.
    const hub = planted({
      'lib/api/app.ts': "import { Hono } from 'hono';\nimport type { User } from '@armatureproject/types';\nimport { branches } from './routes/branches';",
      'lib/api/routes/branches.ts': "import { checkBranch } from '../../operator/check';\nimport { cookies } from 'next/headers';\nimport { useState } from 'react';",
      'lib/api/routes/branches.test.ts': "import { deleteScratchBranch } from '../../operator/repair';",
      'lib/operator/check.ts': '',
      'lib/operator/repair.ts': '',
    });
    expect(hubLeaks(hub)).toEqual([
      'lib/api/routes/branches.ts imports ../../operator/check',
      'lib/api/routes/branches.ts imports next/headers',
      'lib/api/routes/branches.ts imports react',
    ]);

    // On this tree: the hub's modules are found, which a path written with the system's own separator
    // would not be, and then judged.
    const modules = hubModules(tree);
    expect(modules).toEqual(expect.arrayContaining(['lib/api/app.ts', 'lib/api/routes/branches.ts', 'lib/api/filestore/store.ts']));
    expect(modules.filter(isTest)).toEqual([]);
    expect(hubLeaks(tree), 'a module of the hub imports only the hub and packages (app/README.md, "The parts and the products")').toEqual([]);
  });

  it('no page reaches the hub, the desktop core or the operator tools', () => {
    // A planted viewer: one page reaching the hub through a module of its own and the alias, another
    // reaching the desktop core directly.
    const viewer = planted({
      'app/page.tsx': "import { viewerHub } from '@/lib/viewer';",
      'app/(design)/modules/page.tsx': "import Link from 'next/link';\nimport { readSettings } from '../../../lib/desktop/settings';",
      'lib/viewer.ts': "import { createApp } from './api/app';",
      'lib/api/app.ts': '',
      'lib/desktop/settings.ts': '',
    });
    expect(pagesReach(viewer).leaks.sort()).toEqual([
      'app/(design)/modules/page.tsx → lib/desktop/settings.ts',
      'app/page.tsx → lib/viewer.ts → lib/api/app.ts',
    ]);

    // On this tree: the walk follows the alias and relative imports to modules the pages are known to
    // use, and then is judged.
    const { reached, leaks } = pagesReach(tree);
    expect([...reached.keys()]).toEqual(expect.arrayContaining(['app/page.tsx', 'lib/viewer.ts', 'lib/graph/layout.ts']));
    expect(leaks, 'a page reaches the hub over HTTP through lib/viewer.ts (app/README.md, "The parts and the products")').toEqual([]);
  });
});
