import { readFile } from 'node:fs/promises';
import { z } from 'zod';

/**
 * The tools an instance lists on its start page (app/page.tsx): a JSON file on
 * the server, `docker/start/tools.json`, which whoever runs the server edits
 * (docs/deployment.md, "The start page"). `ARMATURE_START_TOOLS` names it. It
 * is read on each request, so a change shows at the next one.
 *
 * The page is public, so an entry holds only what anyone may see. It has no
 * field for a command or a key, and an unknown field refuses the entry: a
 * command from a web page would run on a person's computer, and a pairing key
 * lets a tool write as them, so both belong to the desktop app on that
 * computer (lib/desktop/tools.ts).
 */
export interface StartTool {
  name: string;
  /** What a person uses it for, in a sentence. */
  about: string;
  /** Where it runs: a web page, or a program on the person's computer. */
  where: 'web' | 'computer';
  /** The tool itself on the web, or the page to get it from. */
  link: string;
}

export interface StartTools {
  tools: StartTool[];
  /** What the file has wrong, for the server's log; the page says only that something is. */
  problems: string[];
}

/** An `http` or `https` address with no user name or password in it; any other scheme could run something. */
function isWebAddress(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.username === '' && url.password === '';
  } catch {
    return false;
  }
}

const TOOL = z.strictObject({
  name: z.string().trim().min(1).max(80),
  about: z.string().trim().min(1).max(300),
  where: z.enum(['web', 'computer']),
  link: z.string().refine(isWebAddress, 'is an http or https address, with no user name or password in it'),
});

/** The entries that can be shown, in the file's order, and what is wrong with the rest: one bad entry hides itself alone. */
export function parseTools(text: string): StartTools {
  let list: unknown;
  try {
    list = JSON.parse(text);
  } catch (err) {
    return { tools: [], problems: [`it is not JSON (${(err as Error).message})`] };
  }
  if (!Array.isArray(list)) return { tools: [], problems: ['it is a list of tools, between [ and ]'] };
  const tools: StartTool[] = [];
  const problems: string[] = [];
  list.forEach((entry, i) => {
    const read = TOOL.safeParse(entry);
    if (read.success) tools.push(read.data);
    else problems.push(`tool ${i + 1}: ${read.error.issues.map((e) => [e.path.join('.'), e.message].filter(Boolean).join(' ')).join('; ')}`);
  });
  return { tools, problems };
}

// The last problems logged, so a public page asked for often says each once.
let logged = '';

/** The instance's list; empty when the setting or the file is absent, which is an instance that lists none. */
export async function startTools(file = process.env.ARMATURE_START_TOOLS): Promise<StartTools> {
  let read: StartTools = { tools: [], problems: [] };
  if (file) {
    try {
      read = parseTools(await readFile(file, 'utf8'));
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') read = { tools: [], problems: [(err as Error).message] };
    }
  }
  const now = read.problems.join('\n');
  if (now !== logged) {
    logged = now;
    if (now) console.error(`The start page's list of tools (${file}) has something wrong:\n${now}`);
  }
  return read;
}
