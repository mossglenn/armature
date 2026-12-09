import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { RefusalNotice } from '@/components/RefusalNotice';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Backend, ShellState } from '@/lib/backend';
import { joinCommand, splitCommand } from '@/lib/command';
import { sentence, useInstance } from '@/lib/instance';
import type { AgentRegistered, Refusal, ToolRow, ToolsReply } from '@/lib/types';
import { useRequest } from '@/lib/useShell';

const time = (iso: string | undefined) => (iso ? new Date(iso).toLocaleTimeString() : '');

const STATE: Record<ToolRow['state'], { label: string; variant: 'success' | 'muted' | 'warning' | 'outline' }> = {
  running: { label: 'Running', variant: 'success' },
  stopped: { label: 'Stopped', variant: 'muted' },
  stopping: { label: 'Stopping', variant: 'outline' },
  waiting: { label: 'Starting again soon', variant: 'warning' },
  failed: { label: 'Could not start', variant: 'warning' },
};

/** What the row says under the command: since when it runs, why it waits or failed, when it starts again. */
function detail(row: ToolRow, hubRunning: boolean): string | undefined {
  if (row.state === 'running' && row.pid !== undefined) return `Running since ${time(row.since)} (process ${row.pid})`;
  if (row.state === 'waiting' && row.restartAt === undefined) return `${row.problem ?? 'It waits'}.`;
  if (row.state === 'waiting') return `${row.problem ?? 'It ended'}. It starts again at ${time(row.restartAt)}${row.restarts > 1 ? `, after ${row.restarts} ends in a row` : ''}.`;
  // The tool's executable, not the desktop app: vocabulary-allow: program
  if (row.state === 'failed') return `${row.problem ?? 'It could not be started'}. Correct the command, or start it again once the program is there.`;
  if (row.state === 'stopped' && !row.enabled) return 'Stopped by you; it stays stopped until you start it.';
  if (row.state === 'stopped' && !hubRunning) return 'Starts when the hub runs.';
  return undefined;
}

/**
 * Tools (docs/lint-plan.md §10, step 1; docs/desktop-program-plan.md §4 and §7): the commands the app
 * starts beside the hub, each with the hub's address, the person's ID and the pairing key in its
 * environment, started again with a growing wait when one ends, and stopped before the hub stops.
 * The page adds, starts, stops and removes them; what a tool writes is on the Diagnostics page, and
 * a tool's own interface stays the tool's (the program is not a tool host).
 *
 * A tool started here has the authority a paired tool has, so adding one is the person's own act: in
 * the app, the shell asks in a window of its own before the core is told (src-tauri/src/relay.rs), and
 * the page says what the tool will be given before that.
 *
 * A tool that writes as an agent of its own (Quiver's drafter, a linter posting check runs) needs that
 * agent registered on the instance, which a tool cannot do through the hub. Each row registers it, as
 * the person, and says once this computer's copy of the instance's users holds it (GitHub issue #172).
 */
export function Tools({ backend, state }: { backend: Backend; state?: ShellState }) {
  const { run, busy } = useRequest(backend);
  const [reply, setReply] = useState<ToolsReply | undefined>();
  const [refusal, setRefusal] = useState<{ refusal: Refusal; status: number } | undefined>();
  const [name, setName] = useState('');
  const [line, setLine] = useState('');
  const [removing, setRemoving] = useState<string | undefined>();
  /** The row whose agent form is open, and what is typed in it. */
  const [registering, setRegistering] = useState<{ tool: string; agent: string; displayName: string } | undefined>();
  const [registered, setRegistered] = useState<AgentRegistered['registered'] & { tool: string } | undefined>();
  const instance = useInstance();
  const hubRunning = state?.core === 'running';

  // Read again when the hub starts or stops; each change in between comes as the core's `tools` event.
  useEffect(() => {
    void backend.request<ToolsReply>('tools').then((r) => {
      if (r.status === 200) setReply(r.body);
    });
  }, [backend, state?.core]);
  useEffect(
    () =>
      backend.onEvent((event) => {
        if (event.event === 'tools' && Array.isArray(event.tools)) {
          const tools = event.tools as ToolRow[];
          setReply((now) => (now ? { ...now, tools } : now));
        }
      }),
    [backend]
  );

  const act = async (type: string, fields: Record<string, unknown>) => {
    setRefusal(undefined);
    setRegistered(undefined);
    const outcome = await run<ToolsReply>(type, fields);
    if (!outcome.ok) {
      setRefusal(outcome);
      return false;
    }
    setReply(outcome.body);
    return true;
  };

  const register = async (form: NonNullable<typeof registering>) => {
    setRefusal(undefined);
    setRegistered(undefined);
    const outcome = await run<AgentRegistered>('registerAgent', { name: form.tool, agent: form.agent.trim(), ...(form.displayName.trim() ? { displayName: form.displayName.trim() } : {}) });
    if (!outcome.ok) return setRefusal(outcome);
    const { registered: result, ...list } = outcome.body;
    setReply(list);
    setRegistering(undefined);
    setRegistered({ ...result, tool: form.tool });
  };

  const split = splitCommand(line);
  const words = 'words' in split ? split.words : [];
  const add = async () => {
    if (!name.trim() || !words.length) return;
    if (await act('addTool', { name: name.trim(), command: words })) {
      setName('');
      setLine('');
    }
  };

  const tools = reply?.tools ?? [];
  return (
    <section className="max-w-3xl">
      <PageHeader title="Tools">
        Commands the app starts beside the hub, such as a linter that checks each commit. Each one is given the hub&apos;s address, your ID and the pairing key, as a paired tool is, and is stopped before
        the hub stops.
      </PageHeader>

      {!hubRunning && <p className="mb-4 text-sm">The hub is paused, so no tool runs. Tools start when the hub runs.</p>}
      {reply?.invalid && (
        <p className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900" role="alert">
          {reply.invalid}. No tool runs and this list cannot be changed until then.
        </p>
      )}

      {tools.length === 0 && !reply?.invalid && <p className="text-muted-foreground text-sm">No tools yet. Add one below.</p>}
      <ul className="flex flex-col gap-3" aria-label="Tools">
        {tools.map((row) => {
          const said = detail(row, hubRunning);
          // A wait with no time is a wait for the sign-in (tools.ts, `waitForSignIn`): nothing starts it again but that.
          const state = row.state === 'waiting' && row.restartAt === undefined ? { label: 'Waiting', variant: 'warning' as const } : STATE[row.state];
          return (
            <li key={row.name} className="rounded-lg border p-4" aria-label={row.name}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{row.name}</span>
                <Badge variant={state.variant}>{state.label}</Badge>
                <span className="ml-auto flex gap-2">
                  {row.state === 'waiting' && (
                    <Button size="sm" variant="outline" disabled={busy !== undefined} onClick={() => void act('startTool', { name: row.name })}>
                      Start now
                    </Button>
                  )}
                  {(row.state === 'stopped' || row.state === 'failed') && (
                    <Button size="sm" variant="outline" disabled={busy !== undefined} onClick={() => void act('startTool', { name: row.name })}>
                      {row.state === 'failed' ? 'Try again' : 'Start'}
                    </Button>
                  )}
                  {(row.state === 'running' || row.state === 'waiting' || row.state === 'stopping') && (
                    <Button size="sm" variant="outline" disabled={busy !== undefined || row.state === 'stopping'} onClick={() => void act('stopTool', { name: row.name })}>
                      Stop
                    </Button>
                  )}
                  {registering?.tool !== row.name && (
                    <Button size="sm" variant="ghost" disabled={busy !== undefined} onClick={() => setRegistering({ tool: row.name, agent: row.agent ?? '', displayName: '' })}>
                      {row.agent ? 'Register its agent again…' : 'Register its agent…'}
                    </Button>
                  )}
                  {removing === row.name ? null : (
                    <Button size="sm" variant="ghost" disabled={busy !== undefined} onClick={() => setRemoving(row.name)}>
                      Remove…
                    </Button>
                  )}
                </span>
              </div>
              <p className="mt-2 font-mono text-xs break-all">{joinCommand(row.command)}</p>
              {row.agent && (
                <p className="text-muted-foreground mt-1 text-sm">
                  Writes as <span className="text-foreground font-mono text-xs">{row.agent}</span>, registered on {instance}.
                </p>
              )}
              {registered?.tool === row.name && (
                <p className="mt-2 rounded-md bg-emerald-50 p-2 text-sm text-emerald-900" role="status">
                  {registered.state === 'now' ? `${registered.agent} is registered on ${instance}.` : `${registered.agent} was already registered on ${instance}.`}{' '}
                  {registered.mirror === 'refreshed' ? `${row.name} can write as it now.` : `${row.name} can write as it once the hub runs and you next push or create a workspace.`}
                </p>
              )}
              {registering?.tool === row.name && (
                <form
                  className="mt-3 grid gap-3 rounded-md border p-3"
                  aria-label={`Register the agent of ${row.name}`}
                  onSubmit={(e) => {
                    e.preventDefault();
                    void register(registering);
                  }}
                >
                  <p className="text-muted-foreground text-sm">
                    {sentence(instance)} gets a record of the agent {row.name} writes as, so its commits name it as their author, on your behalf. The tool&apos;s own instructions give its agent&apos;s ID. The
                    record is added in your name.
                  </p>
                  <div className="grid gap-1">
                    <Label htmlFor={`agent-${row.name}`}>Agent ID</Label>
                    <Input
                      id={`agent-${row.name}`}
                      value={registering.agent}
                      className="font-mono text-xs"
                      placeholder="agent:quiver/drafter"
                      spellCheck={false}
                      autoComplete="off"
                      autoCapitalize="off"
                      onChange={(e) => setRegistering({ ...registering, agent: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-1">
                    <Label htmlFor={`agent-name-${row.name}`}>Name shown for it (optional)</Label>
                    <Input id={`agent-name-${row.name}`} value={registering.displayName} placeholder={row.name} onChange={(e) => setRegistering({ ...registering, displayName: e.target.value })} />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" disabled={busy !== undefined || !registering.agent.trim()}>
                      {busy === 'registerAgent' ? 'Registering…' : 'Register'}
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setRegistering(undefined)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
              {said && <p className={row.state === 'failed' || row.state === 'waiting' ? 'mt-2 text-sm text-amber-900' : 'text-muted-foreground mt-2 text-sm'}>{said}</p>}
              {row.endsWithInput === false && (
                <p className="mt-2 rounded-md bg-amber-50 p-2 text-sm text-amber-900">
                  This tool did not end when the app closed its input, and had to be ended by force. If the app is ended outright, it may keep running on its own. A tool the app starts should end when its standard
                  input closes.
                </p>
              )}
              {removing === row.name && (
                <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label={`Confirm removing ${row.name}`}>
                  <span className="text-sm">Stop {row.name} and take it off the list?</span>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      setRemoving(undefined);
                      void act('removeTool', { name: row.name });
                    }}
                  >
                    Remove
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setRemoving(undefined)}>
                    Cancel
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {refusal && (
        <div className="mt-4">
          <RefusalNotice {...refusal} />
        </div>
      )}

      <form
        className="mt-8 rounded-lg border p-4"
        aria-label="Add a tool"
        onSubmit={(e) => {
          e.preventDefault();
          void add();
        }}
      >
        <p className="font-medium">Add a tool</p>
        <p className="text-muted-foreground mt-1 text-sm">
          {/* The tool's executable, not the desktop app: vocabulary-allow: program */}
          Add only a command you would run yourself: it can read and write your workspaces as you. Begin with the full path of the program, or with <code className="font-mono text-xs">armature-node</code> for a
          JavaScript tool, which then runs on the app&apos;s own Node. Put a word with spaces in quotes.
        </p>
        <div className="mt-3 grid gap-3">
          <div className="grid gap-1">
            <Label htmlFor="tool-name">Name</Label>
            <Input id="tool-name" value={name} maxLength={60} placeholder="Lint" onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="tool-command">Command</Label>
            <Input
              id="tool-command"
              value={line}
              className="font-mono text-xs"
              placeholder="armature-node /path/to/armature-lint/dist/armature-lint.mjs watch"
              spellCheck={false}
              autoComplete="off"
              onChange={(e) => setLine(e.target.value)}
            />
            {'problem' in split && <p className="text-destructive text-sm">{split.problem}</p>}
            {words.length > 0 && (
              <p className="text-muted-foreground text-xs" aria-label="The command's words">
                Runs <span className="text-foreground font-mono">{words[0]}</span>
                {words.length > 1 && (
                  <>
                    {' '}
                    with {words.length - 1} argument{words.length > 2 ? 's' : ''}: {words.slice(1).map((w, i) => (
                      // A space between the words, so they are read as words and not run together.
                      <span key={i}>
                        {i > 0 && ' '}
                        <span className="bg-muted text-foreground rounded px-1 font-mono">{w || '""'}</span>
                      </span>
                    ))}
                  </>
                )}
              </p>
            )}
          </div>
        </div>
        <Button type="submit" className="mt-4" disabled={busy !== undefined || !name.trim() || words.length === 0}>
          Add the tool
        </Button>
        {reply && <p className="text-muted-foreground mt-3 text-xs">The list is kept in {reply.file}.</p>}
      </form>
    </section>
  );
}
