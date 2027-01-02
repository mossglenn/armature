'use client';

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import type { createClient } from '@armatureproject/client';
import type { RegistrationEnd } from '@armatureproject/types';
import {
  accessNeedsReread,
  accessRefusalWords,
  branchFor,
  branchWords,
  byBranch,
  byHolder,
  chosenBranch,
  EVERY_BRANCH,
  GRANTABLE,
  grantRecord,
  holdersFor,
  inForce,
  ownerlessBranches,
  requirementRecord,
  requirementWords,
  revokedGrant,
  rulesRecord,
  withdrawnRequirement,
  type AccessAction,
  type Grantable,
  type GrantRecord,
  type RequirementRecord,
  type RuleRecord,
} from '@/lib/access';
import { byKindAndName, endedUsers, endsSignIn, isAgent, roleName, type Person } from '@/lib/people';
import { BUTTON, Choice, FIELD, Field, MUTED, Panel, QUIET } from './Forms';

/**
 * The Access tab (GitHub issue #443): who may do what on the instance, and the
 * three things an administrator changes about it through the document routes
 * on `main` (docs/api.md, "Grants" and "Check requirements"): grant and revoke
 * a role, require a check of merges and withdraw it, and close branches with
 * no owner (ADR-0090), which no route opens again. Every change is a commit
 * under the administrator's name with the reason they give, and is pinned to
 * the commit the lists were read at, so a change made from a list someone has
 * changed since writes nothing (412) and the lists are read again.
 */

type Client = ReturnType<typeof createClient>;

interface Listed {
  /** The grants in force. */
  grants: GrantRecord[];
  /** The requirements in force. */
  requirements: RequirementRecord[];
  /** `BranchesNeedOwners`, when it is in force. */
  rule?: RuleRecord;
  users: Person[];
  ended: ReadonlySet<string>;
  /** The branches the hub has, by name. */
  branches: string[];
  /** `main`'s head when the lists were read: every change is pinned to it. */
  commit?: string;
}

/** What every form on the tab needs: where to write, the commit to pin to, and what to do after. */
interface Ctx {
  client: Client;
  listed: Listed;
  me: string;
  done: (words: string) => void;
  refused: (err: unknown, action: AccessAction) => string;
  reload: () => Promise<void>;
}

/** A problem with what the form holds, found before anything is sent. */
class FormProblem extends Error {}

export function Access({ client, me, onSignInEnded }: { client: Client; me: string; onSignInEnded: (notice: string) => void }) {
  const [listed, setListed] = useState<Listed | undefined>();
  const [problem, setProblem] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | undefined>();

  const refused = useCallback(
    (err: unknown, action: AccessAction): string => {
      console.error(`Access: ${action} refused`, err);
      const words = accessRefusalWords(err, action);
      if (endsSignIn(err)) onSignInEnded(words);
      return words;
    },
    [onSignInEnded]
  );

  const load = useCallback(async () => {
    try {
      // The grants first, for main's head; the other records read at that commit, so the lists agree with each other and with the pin.
      // The class's name, which the hub reads: vocabulary-allow: grant
      const grants = await client.documents.list('Grant');
      const at = grants.commit ? { ref: grants.commit } : {};
      const [requirements, rules, users, ends, branches] = await Promise.all([
        client.documents.list('CheckRequirement', at),
        client.documents.list('InstanceRule', at),
        client.users.list(at),
        client.documents.list('RegistrationEnd', at),
        client.branches.list(),
      ]);
      setListed({
        grants: (grants.data as GrantRecord[]).filter((grant) => inForce(grant)),
        requirements: (requirements.data as RequirementRecord[]).filter((requirement) => requirement.status === 'Active').sort((a, b) => a.check.localeCompare(b.check) || a['@id'].localeCompare(b['@id'])),
        rule: (rules.data as RuleRecord[]).find((rule) => rule.rule === 'BranchesNeedOwners'),
        users: byKindAndName(users.data as Person[]),
        ended: endedUsers(ends.data as RegistrationEnd[]),
        branches: branches.data.map((branch) => branch.name),
        commit: grants.commit,
      });
      setProblem(undefined);
    } catch (err) {
      setProblem(refused(err, 'list'));
    }
  }, [client, refused]);

  useEffect(() => {
    // The first read, once the tab is shown; every change reads the lists again when it is done.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load sets state only after its reads answer, never during the effect
    void load();
  }, [load]);

  useEffect(() => {
    // A link from the Health tab names a section (#access-owners): shown once the lists are, since it is not there before.
    // Then the address is the tab's alone again, with no entry added to the history: every change reads the lists again,
    // and a section still named there would pull the page back to it each time. The same link followed again still scrolls.
    const section = listed && window.location.hash.startsWith('#access-') ? document.getElementById(window.location.hash.slice(1)) : null;
    if (!section) return;
    section.scrollIntoView();
    window.history.replaceState(window.history.state, '', '#access');
  }, [listed]);

  const done = (words: string) => {
    setNotice(words);
    void load();
  };

  return (
    <>
      <p className={`text-sm ${MUTED}`}>Who may do what on this instance. Each change is a commit under your name, with the reason you give; everyone registered can read the reason.</p>
      {notice && (
        <p role="status" className="mt-4 text-sm">
          {notice}
        </p>
      )}
      {problem && (
        <p role="alert" className="mt-6 text-sm">
          {problem}
        </p>
      )}
      {listed === undefined && !problem && <p className={`mt-6 text-sm ${MUTED}`}>Reading who may do what…</p>}
      {listed && (
        <>
          <Grants ctx={{ client, listed, me, done, refused, reload: load }} />
          <Requirements ctx={{ client, listed, me, done, refused, reload: load }} />
          <Owners ctx={{ client, listed, me, done, refused, reload: load }} />
        </>
      )}
    </>
  );
}

/** Writes one record on `main`, pinned to the commit the lists were read at. */
const write = (ctx: Ctx, message: string, document: Record<string, unknown>) =>
  ctx.client.documents.batch({ message, documents: [document as never], ifMatch: ctx.listed.commit });

/**
 * A change in a form opened in place: its fields, then the reason, kept with
 * the commit. `work` does the change and says what it did; a refusal is shown
 * in the form, and one that means the lists moved reads them again.
 */
function Change({ ctx, label, submit, working, action, work, close, children, reasonHint = 'Kept with the commit.' }: { ctx: Ctx; label: string; submit: string; working: string; action: AccessAction; work: (text: (name: string) => string) => Promise<string>; close: () => void; children?: ReactNode; reasonHint?: string }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | undefined>();
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? '');
    setBusy(true);
    try {
      const words = await work(text);
      close();
      ctx.done(words);
    } catch (err) {
      if (err instanceof FormProblem) setProblem(err.message);
      else {
        setProblem(ctx.refused(err, action));
        if (accessNeedsReread(err)) await ctx.reload();
      }
    } finally {
      setBusy(false);
    }
  };
  return (
    <Panel label={label} onSubmit={onSubmit} busy={busy} problem={problem} submit={submit} working={working} cancel={close}>
      {children}
      <Field name="message" label="Reason" hint={reasonHint} required />
    </Panel>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-8">
      <h3 id={id} className="text-lg font-semibold tracking-tight">
        {title}
      </h3>
      {children}
    </section>
  );
}

const nameOf = (ctx: Ctx, user: string) => ctx.listed.users.find((person) => person['@id'] === user)?.displayName ?? user;

function Grants({ ctx }: { ctx: Ctx }) {
  const [view, setView] = useState<'holder' | 'branch'>('holder');
  const [granting, setGranting] = useState(false);
  const { listed } = ctx;
  const ownerless = new Set(ownerlessBranches(listed.branches, listed.grants));
  return (
    <Section id="access-grants" title="Roles">
      <p className={`mt-1 text-sm ${MUTED}`}>The roles in force. An owner is given a branch when they create it; an administrator gives every role.</p>
      <p className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={BUTTON} onClick={() => setGranting(true)} disabled={granting}>
          Give a role
        </button>
        <button type="button" className={QUIET} aria-pressed={view === 'holder'} onClick={() => setView('holder')}>
          By person
        </button>
        <button type="button" className={QUIET} aria-pressed={view === 'branch'} onClick={() => setView('branch')}>
          By branch
        </button>
      </p>
      {granting && <GrantForm ctx={ctx} close={() => setGranting(false)} />}
      {view === 'holder' ? (
        <ul aria-label="Roles by person" className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {byHolder(listed.grants, listed.users).map((holding) => (
            <li key={holding.user} className="py-3">
              <p className="font-medium">
                {holding.name}
                {holding.agent && <span className={`ml-2 text-xs ${MUTED}`}>agent</span>}
                {holding.user === ctx.me && <span className={`ml-2 text-xs ${MUTED}`}>you</span>}
                {listed.ended.has(holding.user) && <span className="ml-2 rounded bg-zinc-200 px-1.5 py-0.5 text-xs dark:bg-zinc-800">Registration ended: these confer nothing</span>}
              </p>
              <ul className="mt-1">
                {holding.grants.map((grant) => (
                  <GrantRow key={grant['@id']} ctx={ctx} grant={grant} words={roleName(grant)} gone={grant.branch !== undefined && !listed.branches.includes(grant.branch)} />
                ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : (
        <ul aria-label="Roles by branch" className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {byBranch(listed.grants, listed.branches).map((on) => (
            <li key={on.branch ?? ''} className="py-3">
              <p className="font-medium">
                {branchWords(on.branch)}
                {on.branch !== undefined && ownerless.has(on.branch) && <span className="ml-2 rounded bg-zinc-200 px-1.5 py-0.5 text-xs dark:bg-zinc-800">No owner</span>}
                {on.gone && <span className="ml-2 rounded bg-zinc-200 px-1.5 py-0.5 text-xs dark:bg-zinc-800">No such branch</span>}
              </p>
              {on.grants.length === 0 ? (
                <p className={`mt-1 text-sm ${MUTED}`}>No role is for this branch alone.</p>
              ) : (
                <ul className="mt-1">
                  {on.grants.map((grant) => (
                    <GrantRow key={grant['@id']} ctx={ctx} grant={grant} words={`${nameOf(ctx, grant.user)}: ${grant.role}`} />
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

/** `gone`: the grant names a branch the hub does not have, which the Health tab sends here to be removed; by branch, the branch's heading says so instead. */
function GrantRow({ ctx, grant, words, gone = false }: { ctx: Ctx; grant: GrantRecord; words: string; gone?: boolean }) {
  const [revoking, setRevoking] = useState(false);
  const own = grant.user === ctx.me && grant.role === 'Administrator';
  return (
    <li className="py-1">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span>
          {words}
          {gone && <span className="ml-2 rounded bg-zinc-200 px-1.5 py-0.5 text-xs dark:bg-zinc-800">No such branch</span>}
          {grant.role === 'Relay' && grant.expires && <span className={MUTED}> until {grant.expires}</span>}
          {grant.rationale && <span className={`ml-2 ${MUTED}`}>“{grant.rationale}”</span>}
        </span>
        {!revoking && (
          <button type="button" className={QUIET} onClick={() => setRevoking(true)}>
            Remove
          </button>
        )}
      </div>
      {revoking && (
        <Change
          ctx={ctx}
          label={`Remove ${nameOf(ctx, grant.user)}’s role: ${roleName(grant)}`}
          submit="Remove"
          working="Removing…"
          action="revoke"
          close={() => setRevoking(false)}
          work={async (text) => {
            await write(ctx, text('message').trim(), revokedGrant(grant, text('message').trim()));
            return `${nameOf(ctx, grant.user)} no longer holds ${roleName(grant)}.`;
          }}
        >
          {own && <p className="text-sm">This is your own role. Once it is removed, this section is gone at your next sign-in, and only another administrator can give it back.</p>}
        </Change>
      )}
    </li>
  );
}

/** Granting a role; `owner` opens it as the owner of that branch, for a branch that has none. */
function GrantForm({ ctx, close, owner }: { ctx: Ctx; close: () => void; owner?: string }) {
  const [role, setRole] = useState<Grantable>(owner ? 'Owner' : 'Maintainer');
  const holders = holdersFor(ctx.listed.users).filter((person) => !ctx.listed.ended.has(person['@id']));
  const others = ctx.listed.branches.filter((name) => name !== 'main').sort();
  const branches: (readonly [string, string])[] =
    branchFor(role) === 'one' ? others.map((name) => [name, name] as const) : [[EVERY_BRANCH, 'Every branch'], ['main', 'main'], ...others.map((name) => [name, name] as const)];
  const label = owner ? `Assign an owner to ${owner}` : 'Give a role';
  if (holders.length === 0) return <p className={`mt-3 text-sm ${MUTED}`}>No one registered can hold a role. Register a person on the People tab first.</p>;
  return (
    <Change
      ctx={ctx}
      label={label}
      submit={owner ? 'Assign' : 'Give'}
      working={owner ? 'Assigning…' : 'Giving…'}
      action="grant"
      close={close}
      work={async (text) => {
        const branch = branchFor(role) === 'every' ? undefined : chosenBranch(text('branch'));
        if (branchFor(role) === 'one' && !branch) throw new FormProblem('An owner is for one branch: choose it.');
        await write(ctx, text('message').trim(), grantRecord({ user: text('user'), role, branch, reason: text('message').trim() }));
        return `${nameOf(ctx, text('user'))} holds ${roleName({ role, branch })}.`;
      }}
    >
      {!owner && <Choice name="role" label="Role" options={GRANTABLE.map((r) => [r, r] as const)} value={role} onChange={(value) => setRole(value as Grantable)} />}
      <Choice name="user" label="Person" options={holders.map((person) => [person['@id'], `${person.displayName} (${person.externalId})`] as const)} />
      {owner ? (
        <input type="hidden" name="branch" value={owner} />
      ) : (
        branchFor(role) !== 'every' &&
        (branches.length ? (
          <Choice key={role} name="branch" label="Branch" options={branches} hint={role === 'Owner' ? 'main has no owner.' : undefined} />
        ) : (
          <p className={`text-sm ${MUTED}`}>There is no branch but main, which has no owner.</p>
        ))
      )}
      {role === 'Administrator' && <p className={`text-sm ${MUTED}`}>An administrator gives and removes every role and registers people, on every branch.</p>}
    </Change>
  );
}

function Requirements({ ctx }: { ctx: Ctx }) {
  const [adding, setAdding] = useState(false);
  const { listed } = ctx;
  return (
    <Section id="access-checks" title="Required checks">
      <p className={`mt-1 text-sm ${MUTED}`}>The result of a tool’s check that a merge must carry. Its reporter is the agent whose runs count; its settings are the tool’s, which the instance keeps without reading.</p>
      <p className="mt-4">
        <button type="button" className={BUTTON} onClick={() => setAdding(true)} disabled={adding}>
          Require a check
        </button>
      </p>
      {adding && <RequireForm ctx={ctx} close={() => setAdding(false)} />}
      {listed.requirements.length === 0 ? (
        <p className={`mt-4 text-sm ${MUTED}`}>No check is required.</p>
      ) : (
        <ul aria-label="Required checks" className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {listed.requirements.map((requirement) => (
            <RequirementRow key={requirement['@id']} ctx={ctx} requirement={requirement} />
          ))}
        </ul>
      )}
    </Section>
  );
}

function RequirementRow({ ctx, requirement }: { ctx: Ctx; requirement: RequirementRecord }) {
  const [withdrawing, setWithdrawing] = useState(false);
  const settings = JSON.stringify(requirement.params);
  // A requirement binding merges into a branch the hub does not have, which the Health tab sends here to be withdrawn.
  const gone = requirement.branch !== undefined && !ctx.listed.branches.includes(requirement.branch);
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-medium">
            <span className="font-mono">{requirement.check}</span>
            <span className={`ml-2 text-sm font-normal ${MUTED}`}>{requirementWords(requirement)}</span>
            {gone && <span className="ml-2 rounded bg-zinc-200 px-1.5 py-0.5 text-xs font-normal dark:bg-zinc-800">No such branch</span>}
          </p>
          <p className={`mt-1 text-sm ${MUTED}`}>
            Reported by {nameOf(ctx, requirement.reporter)}
            {settings !== '{}' && (
              <>
                {' '}
                · settings <code className="break-all">{settings}</code>
              </>
            )}
            {requirement.rationale && <> · “{requirement.rationale}”</>}
          </p>
        </div>
        {!withdrawing && (
          <button type="button" className={QUIET} onClick={() => setWithdrawing(true)}>
            Withdraw
          </button>
        )}
      </div>
      {withdrawing && (
        <Change
          ctx={ctx}
          label={`Withdraw ${requirement.check}`}
          submit="Withdraw"
          working="Withdrawing…"
          action="withdraw"
          close={() => setWithdrawing(false)}
          work={async (text) => {
            await write(ctx, text('message').trim(), withdrawnRequirement(requirement, text('message').trim()));
            return `${requirement.check} is no longer required.`;
          }}
        />
      )}
    </li>
  );
}

function RequireForm({ ctx, close }: { ctx: Ctx; close: () => void }) {
  const agents = ctx.listed.users.filter((user) => isAgent(user) && !ctx.listed.ended.has(user['@id']));
  if (agents.length === 0) return <p className={`mt-3 text-sm ${MUTED}`}>A check is reported by a tool’s agent, and none is registered. Register the tool’s agent on the People tab first.</p>;
  const targets = ['main', ...ctx.listed.branches.filter((name) => name !== 'main').sort()];
  return (
    <Change
      ctx={ctx}
      label="Require a check"
      submit="Require"
      working="Requiring…"
      action="require"
      close={close}
      work={async (text) => {
        const result = requirementRecord({
          check: text('check'),
          branch: text('branch'),
          fromPrefix: text('fromPrefix'),
          reporter: text('reporter'),
          level: text('level') === 'Advisory' ? 'Advisory' : 'Required',
          locked: text('locked') === 'on',
          params: text('params'),
          reason: text('message'),
        });
        if ('problem' in result) throw new FormProblem(result.problem);
        await write(ctx, text('message').trim(), result.record);
        return `${text('check').trim()} is required.`;
      }}
    >
      <Field name="check" label="Check" hint="The name the tool gives it, such as lint/team." required />
      <Choice name="branch" label="Merges into" options={targets.map((name) => [name, name] as const)} />
      <Field name="fromPrefix" label="From branches starting" hint="Left empty, it binds merges from every branch." />
      <Choice name="reporter" label="Reporter" hint="The agent whose runs count." options={agents.map((agent) => [agent['@id'], `${agent.displayName} (${agent.externalId})`] as const)} />
      <Choice name="level" label="Level" options={[['Required', 'Required: a merge waits for it to pass'], ['Advisory', 'Advisory: shown at the merge, never refuses']]} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="locked" /> Locked: binds merges into every branch, and only an administrator changes it or sets it aside
      </label>
      <label className="block text-sm">
        <span className="font-medium">Settings</span>
        <span className={`ml-2 ${MUTED}`}>The tool’s, as JSON. Left empty, none.</span>
        <textarea name="params" rows={3} className={`${FIELD} font-mono`} autoComplete="off" />
      </label>
      <p className={`text-sm ${MUTED}`}>A check of merges into a branch not locked is written by a maintainer of it, or of every branch, even when you are an administrator.</p>
    </Change>
  );
}

function Owners({ ctx }: { ctx: Ctx }) {
  const [closing, setClosing] = useState(false);
  const [assigning, setAssigning] = useState<string | undefined>();
  const { listed } = ctx;
  const ownerless = ownerlessBranches(listed.branches, listed.grants);
  return (
    <Section id="access-owners" title="Branches with no owner">
      {listed.rule ? (
        <p className="mt-1 text-sm">
          {/* A branch deleted on the instance: vocabulary-allow: delete */}
          Closed. A branch with no owner is written to, merged into and deleted only by a maintainer of every branch.
          {listed.rule.rationale && <span className={`ml-1 ${MUTED}`}>“{listed.rule.rationale}”</span>}
        </p>
      ) : (
        <>
          {/* A branch deleted on the instance: vocabulary-allow: delete */}
          <p className="mt-1 text-sm">Open. Anyone registered may write to, merge into and delete a branch with no owner.</p>
          {!closing && (
            <p className="mt-3">
              <button type="button" className={BUTTON} onClick={() => setClosing(true)}>
                Close branches with no owner
              </button>
            </p>
          )}
          {closing && (
            <Change
              ctx={ctx}
              label="Close branches with no owner"
              submit="Close"
              working="Closing…"
              action="close"
              close={() => setClosing(false)}
              reasonHint="Kept with the rule. Name no person in it."
              work={async (text) => {
                await write(ctx, text('message').trim(), rulesRecord(text('message').trim()));
                return 'Branches with no owner are closed.';
              }}
            >
              {/* For administrators, whose word for who runs the instance it is: vocabulary-allow: operator */}
              <p className="text-sm">No page or route opens them again: only the instance’s operator can. Give each branch below an owner first if its people should keep writing to it.</p>
            </Change>
          )}
        </>
      )}
      {ownerless.length === 0 ? (
        <p className={`mt-4 text-sm ${MUTED}`}>Every branch but main has an owner.</p>
      ) : (
        <ul aria-label="Branches with no owner" className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {ownerless.map((branch) => (
            <li key={branch} className="py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium">{branch}</span>
                {assigning !== branch && (
                  <button type="button" className={QUIET} onClick={() => setAssigning(branch)}>
                    Assign an owner
                  </button>
                )}
              </div>
              {assigning === branch && <GrantForm ctx={ctx} owner={branch} close={() => setAssigning(undefined)} />}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
