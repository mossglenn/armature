'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import type { BranchViolations, createClient } from '@armatureproject/client';
import { findingsOf, healthBranchGone, healthNeedsReread, healthRefusalWords, repairOf, type Finding, type HealthAction } from '@/lib/health';
import { endsSignIn } from '@/lib/people';
import { Choice, MUTED, Panel, QUIET } from './Forms';

/**
 * The Health tab (GitHub issue #444): what `GET /branches/:name/violations`
 * finds on a branch, `main` by default, each finding with its repair
 * (docs/api.md, Branches): on the Access tab for a grant, a requirement or a
 * branch with no owner, here for a merge request, and the operator's command
 * for what no route may do (../../lib/health.ts says which, and why). The
 * read writes nothing. The rules hold on every write, so what it finds is a
 * record older than a rule, or one written around the hub.
 */

type Client = ReturnType<typeof createClient>;

interface Checked {
  report: BranchViolations;
  findings: Finding[];
  /** The workspace records the findings name, read at the commit checked, for the operator's command. */
  workspaces: ReadonlyMap<string, Record<string, unknown>>;
}

/** `as`: the administrator's own `externalId`, whom an operator's command names as the author of the repair. */
export function Health({ client, as, onSignInEnded }: { client: Client; as: string; onSignInEnded: (notice: string) => void }) {
  const [branch, setBranch] = useState('main');
  const [branches, setBranches] = useState<string[]>(['main']);
  const [checked, setChecked] = useState<Checked | undefined>();
  const [checking, setChecking] = useState(false);
  const [problem, setProblem] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | undefined>();
  /** The latest reading's number: an answer to an earlier one, for a branch chosen before, is dropped, whichever answers last. */
  const latest = useRef(0);
  /**
   * The branches as the hub listed them last, undefined until it answers, for
   * the words of a refusal: a ref, not state, so that `check` stays the same
   * function and the first reading's effect does not run again when they change.
   */
  const known = useRef<readonly string[] | undefined>(undefined);

  const refused = useCallback(
    (err: unknown, action: HealthAction): string => {
      console.error(`Health: ${action} refused`, err);
      const words = healthRefusalWords(err, action, known.current);
      if (endsSignIn(err)) onSignInEnded(words);
      return words;
    },
    [onSignInEnded]
  );

  /**
   * Reads what `name` breaks. `carried` is a refusal to show meanwhile and
   * after: a repair's, which reads again, so that its words outlive the form
   * that showed them, since the report and its forms go while reading.
   */
  const check = useCallback(
    async function read(name: string, carried?: string): Promise<void> {
      const turn = ++latest.current;
      const current = () => turn === latest.current;
      setChecking(true);
      setChecked(undefined);
      setProblem(carried);
      // The branches beside the reading, so the choice offers what there is now: a branch gone since is no longer among them.
      const listing = client.branches
        .list()
        .then((listed) => {
          if (!current()) return;
          const names = ['main', ...listed.data.map((b) => b.name).filter((n) => n !== 'main').sort()];
          known.current = names;
          setBranches(names);
        })
        .catch((err: unknown) => console.error('Health: listing the branches', err));
      try {
        const report = await client.branches.violations(name);
        const findings = findingsOf(report.data.violations);
        const workspaces = new Map<string, Record<string, unknown>>();
        await Promise.all(
          findings
            .filter((finding) => finding.code === 'workspace_without_branch' && finding.id)
            .map(async ({ id }) => {
              try {
                const record = await client.documents.get('Workspace', id as string, { ref: report.data.commit });
                workspaces.set(id as string, record.data as unknown as Record<string, unknown>);
              } catch (err) {
                // The command is then shown as a template to fill in, which is still the repair.
                console.error(`Health: reading ${id} for its command`, err);
              }
            })
        );
        if (current()) setChecked({ report: report.data, findings, workspaces });
      } catch (err) {
        const words = refused(err, 'check');
        if (!current()) return;
        if (healthBranchGone(err) && name !== 'main') {
          // A branch gone since it was chosen: the choice goes back to main, and main is read, the refusal shown meanwhile and after.
          // That reading is the latest, so this one's `finally` leaves the "checking" flag to it.
          setBranch('main');
          void read('main', words);
          return;
        }
        // Any other refusal keeps the branch chosen, so that Read again tries it once more.
        setProblem(words);
      } finally {
        await listing;
        if (current()) setChecking(false);
      }
    },
    [client, refused]
  );

  useEffect(() => {
    // The first reading, of main, once the tab is shown; choosing a branch or making a repair reads again.
    void check('main');
  }, [check]);

  const done = (words: string) => {
    setNotice(words);
    void check(branch);
  };
  const reread = (words: string) => {
    setNotice(undefined);
    void check(branch, words);
  };

  return (
    <>
      <p className={`text-sm ${MUTED}`}>
        The rules the records on a branch break. The instance holds every rule at every write, so what is found here is a record written before its rule, or around the instance. Reading them writes nothing.
      </p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div className="min-w-48">
          <Choice
            name="branch"
            label="Branch"
            options={branches.map((name) => [name, name] as const)}
            value={branch}
            onChange={(name) => {
              setBranch(name);
              setNotice(undefined);
              void check(name);
            }}
          />
        </div>
        <button type="button" className={QUIET} disabled={checking} onClick={() => void check(branch)}>
          Read again
        </button>
      </div>
      {notice && (
        <p role="status" className="mt-4 text-sm">
          {notice}
        </p>
      )}
      {problem && (
        <p role="alert" className="mt-4 text-sm">
          {problem}
        </p>
      )}
      {checking && <p className={`mt-6 text-sm ${MUTED}`}>Reading every record on {branch}. The first reading at a commit can take some seconds.</p>}
      {checked && !checking && <Report checked={checked} client={client} as={as} refused={refused} done={done} reread={reread} />}
    </>
  );
}

function Report({ checked, client, as, refused, done, reread }: { checked: Checked; client: Client; as: string; refused: (err: unknown, action: HealthAction) => string; done: (words: string) => void; reread: (words: string) => void }) {
  const { report, findings, workspaces } = checked;
  const onMain = report.branch === 'main';
  return (
    <section aria-labelledby="health-found" className="mt-6">
      <h3 id="health-found" className="text-lg font-semibold tracking-tight">
        {findings.length === 0 ? `Nothing is wrong on ${report.branch}` : `${findings.length} to put right on ${report.branch}`}
      </h3>
      <p className={`mt-1 text-sm ${MUTED}`}>
        {report.documents} {report.documents === 1 ? 'record' : 'records'} read at commit <code className="break-all">{report.commit}</code>.{' '}
        {onMain ? 'What is found about branches is as they are now, the rest as of that commit.' : 'The rules about the whole instance are judged on main alone.'}
      </p>
      {report.skipped.length > 0 && (
        <details className={`mt-2 text-sm ${MUTED}`}>
          <summary>Left out: {report.skipped.length === 1 ? 'one rule' : `${report.skipped.length} rules`} about a write rather than a state</summary>
          <ul className="mt-1 list-disc pl-5">
            {report.skipped.map((rule) => (
              <li key={rule.code}>
                <code>{rule.code}</code>: {rule.reason}
              </li>
            ))}
          </ul>
        </details>
      )}
      {findings.length > 0 && (
        <ul aria-label="Findings" className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {findings.map((finding, at) => (
            <FindingRow
              key={`${finding.code} ${finding.id ?? at}`}
              finding={finding}
              client={client}
              repair={repairOf(finding, { branch: report.branch, as, workspace: finding.id ? workspaces.get(finding.id) : undefined })}
              refused={refused}
              done={done}
              reread={reread}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function FindingRow({ finding, repair, client, refused, done, reread }: { finding: Finding; repair: ReturnType<typeof repairOf>; client: Client; refused: (err: unknown, action: HealthAction) => string; done: (words: string) => void; reread: (words: string) => void }) {
  return (
    <li className="py-3">
      <p className="font-medium">
        <code>{finding.code}</code>
        {finding.id && <span className={`ml-2 text-sm font-normal ${MUTED} break-all`}>{finding.id}</span>}
      </p>
      {finding.messages.map((message, at) => (
        // By place: nothing makes two violations of one rule by one record word themselves apart.
        <p key={at} className={`mt-1 text-sm ${MUTED}`}>
          {message}
        </p>
      ))}
      <div className="mt-2 text-sm">
        {repair.kind === 'access' && (
          <p>
            {repair.words}{' '}
            <a href={`#${repair.section}`} className="font-medium underline">
              Go to Access
            </a>
          </p>
        )}
        {repair.kind === 'close' && <CloseRequest request={repair.request} client={client} refused={refused} done={done} reread={reread} />}
        {repair.kind === 'command' && (
          <>
            <p>{repair.words}</p>
            <pre aria-label={`The command for ${finding.id ?? finding.code}`} className="mt-2 overflow-x-auto rounded-md bg-zinc-100 p-3 text-xs dark:bg-zinc-900">
              <code>{repair.command}</code>
            </pre>
            {!repair.filled && <p className={`mt-1 ${MUTED}`}>Fill in each part in angle brackets first.</p>}
          </>
        )}
      </div>
    </li>
  );
}

/**
 * `POST /merge-requests/:id/close`: the request closed unmerged, as by the
 * administrator; the hub writes the commit's message itself. Closing and a
 * refusal that means the findings moved both read them again, which takes
 * this form away with the report, so such a refusal goes to `reread`, shown
 * above the findings; any other stays in the form.
 */
function CloseRequest({ request, client, refused, done, reread }: { request: string; client: Client; refused: (err: unknown, action: HealthAction) => string; done: (words: string) => void; reread: (words: string) => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | undefined>();
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      await client.mergeRequests.close(request);
      setOpen(false);
      done(`${request} is closed.`);
    } catch (err) {
      const words = refused(err, 'close');
      if (healthNeedsReread(err)) reread(words);
      else setProblem(words);
    } finally {
      setBusy(false);
    }
  };
  if (!open) {
    return (
      <p>
        Close the request: nothing can be merged from a branch that is gone.{' '}
        <button type="button" className={QUIET} onClick={() => setOpen(true)}>
          Close the request
        </button>
      </p>
    );
  }
  return (
    <Panel label={`Close ${request}`} onSubmit={onSubmit} busy={busy} problem={problem} submit="Close" working="Closing…" cancel={() => setOpen(false)}>
      <p className="text-sm">It is closed unmerged, as decided by you. Its branches stay as they are.</p>
    </Panel>
  );
}
