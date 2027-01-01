'use client';

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { HubError, type createClient, type EndedRegistration } from '@armatureproject/client';
import type { RegistrationEnd } from '@armatureproject/types';
import { byKindAndName, endedUsers, endsSignIn, isAgent, needsReread, optional, refusalWords, roleName, type PeopleAction, type Person } from '@/lib/people';

/**
 * The People tab (GitHub issue #442): everyone registered on the instance,
 * with the four things an administrator does to a registration through the
 * hub's routes (docs/api.md, "Users"): register a person, correct their name,
 * email and institution (PUT /users/:id, PR #441), end their registration and
 * restore it (ADR-0092). Who signs in as a person, and two records for one
 * person, stay the operator's on the server (docs/browser-repair-plan.md §7,
 * question 4). Every change takes a reason, kept with the commit.
 */

type Client = ReturnType<typeof createClient>;

const MUTED = 'text-zinc-600 dark:text-zinc-400';
const BUTTON =
  'inline-block rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300';
const QUIET = 'inline-block rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-900';
const FIELD = 'mt-1 block w-full rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950';

interface Listed {
  users: Person[];
  ended: ReadonlySet<string>;
  /** `main`'s head when the list was read: a correction is pinned to it, so one filled in from this list writes nothing if `main` moved since. */
  commit?: string;
}

export function People({ client, me, issuer, onSignInEnded }: { client: Client; me: string; issuer?: string; onSignInEnded: (notice: string) => void }) {
  const [listed, setListed] = useState<Listed | undefined>();
  const [problem, setProblem] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | undefined>();

  /** A refusal the page acts on: an ended sign-in goes back to /me's button; anything else is shown where it happened. */
  const refused = useCallback(
    (err: unknown, action: PeopleAction): string => {
      console.error(`People: ${action} refused`, err);
      const words = refusalWords(err, action);
      if (endsSignIn(err)) onSignInEnded(words);
      return words;
    },
    [onSignInEnded]
  );

  const load = useCallback(async () => {
    try {
      const [users, ends] = await Promise.all([client.users.list(), client.documents.list('RegistrationEnd')]);
      setListed({ users: byKindAndName(users.data as Person[]), ended: endedUsers(ends.data as RegistrationEnd[]), commit: users.commit });
      setProblem(undefined);
    } catch (err) {
      setProblem(refused(err, 'list'));
    }
  }, [client, refused]);

  useEffect(() => {
    // The first read, once the tab is shown; every change reads the list again when it is done.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load sets state only after its reads answer, never during the effect
    void load();
  }, [load]);

  const done = (words: string) => {
    setNotice(words);
    void load();
  };

  return (
    <>
      <p className={`text-sm ${MUTED}`}>Everyone registered on this instance. Each change is a commit under your name, with the reason you give; everyone registered can read the reason.</p>
      {notice && (
        <p role="status" className="mt-4 text-sm">
          {notice}
        </p>
      )}
      <Register client={client} issuer={issuer} refused={refused} done={done} />
      {problem && (
        <p role="alert" className="mt-6 text-sm">
          {problem}
        </p>
      )}
      {listed === undefined && !problem && <p className={`mt-6 text-sm ${MUTED}`}>Reading who is registered…</p>}
      {listed && (
        <ul aria-label="Registered" className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {listed.users.map((user) => (
            <Row key={user['@id']} client={client} user={user} read={listed.commit} ended={listed.ended.has(user['@id'])} self={user['@id'] === me} refused={refused} done={done} reread={load} />
          ))}
        </ul>
      )}
    </>
  );
}

type Refused = (err: unknown, action: PeopleAction) => string;

/**
 * Under `oidc` the hub finds a person by their provider and their ID together
 * (lib/api/identity.ts, findUserByExternalId), so a person registered ahead of
 * their first sign-in carries the provider's issuer, or the sign-in would never
 * find them. An agent signs in by no provider and carries none (docs/api.md,
 * POST /users).
 */
function Register({ client, issuer, refused, done }: { client: Client; issuer?: string; refused: Refused; done: (words: string) => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | undefined>();
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? '');
    setBusy(true);
    try {
      const displayName = text('displayName').trim();
      const externalId = text('externalId').trim();
      await client.users.register({
        message: text('message').trim(),
        user: { displayName, externalId, email: optional(text('email')), institution: optional(text('institution')), ...(issuer && !isAgent({ externalId }) ? { issuer } : {}) },
      });
      setOpen(false);
      setProblem(undefined);
      done(`${displayName} is registered.`);
    } catch (err) {
      setProblem(refused(err, 'register'));
    } finally {
      setBusy(false);
    }
  };
  if (!open) {
    return (
      <p className="mt-6">
        <button type="button" className={BUTTON} onClick={() => setOpen(true)}>
          Register a person
        </button>
      </p>
    );
  }
  return (
    <form onSubmit={submit} aria-label="Register a person" className="mt-6 space-y-3 rounded-md border border-zinc-200 p-4 dark:border-zinc-800">
      <Field name="displayName" label="Name" required />
      <Field name="externalId" label="ID" hint="What the sign-in provider calls them: the subject of their sign-in (sub), or for an agent agent:<tool>/<name>." required />
      <Field name="email" label="Email" type="email" />
      <Field name="institution" label="Institution" />
      <Field name="message" label="Reason" hint="Kept with the commit." required />
      {problem && (
        <p role="alert" className="text-sm">
          {problem}
        </p>
      )}
      <p className="flex gap-2">
        <button type="submit" className={BUTTON} disabled={busy}>
          {busy ? 'Registering…' : 'Register'}
        </button>
        <button type="button" className={QUIET} disabled={busy} onClick={() => setOpen(false)}>
          Cancel
        </button>
      </p>
    </form>
  );
}

type Mode = 'view' | 'correct' | 'end' | 'restore';

function Row({ client, user, read, ended, self, refused, done, reread }: { client: Client; user: Person; read?: string; ended: boolean; self: boolean; refused: Refused; done: (words: string) => void; reread: () => Promise<void> }) {
  const [mode, setMode] = useState<Mode>('view');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | undefined>();
  const [kept, setKept] = useState<EndedRegistration | undefined>();

  const act = async (action: PeopleAction, work: () => Promise<string>) => {
    setBusy(true);
    try {
      const words = await work();
      setMode('view');
      setProblem(undefined);
      done(words);
    } catch (err) {
      setProblem(refused(err, action));
      // The state moved under the administrator: show it as it is now, for them to choose again.
      if (needsReread(err)) {
        await reread();
        if (action === 'restore') await readKept();
      }
    } finally {
      setBusy(false);
    }
  };

  const readKept = async () => {
    try {
      const { data } = await client.users.registration(user['@id']);
      setKept(data.ended ? data : undefined);
      if (!data.ended) setProblem(refusalWords(new HubError(409, 'registration_not_ended', 'The registration is in force.'), 'restore'));
    } catch (err) {
      setProblem(refused(err, 'restore'));
    }
  };

  const open = (next: Mode) => {
    setProblem(undefined);
    setMode(next);
    if (next === 'restore') void readKept();
  };

  const form = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    return (name: string) => String(data.get(name) ?? '');
  };

  const correct = (event: FormEvent<HTMLFormElement>) => {
    const text = form(event);
    void act('correct', async () => {
      const { data } = await client.users.correct(user['@id'], {
        ifMatch: read,
        message: text('message').trim(),
        user: { displayName: text('displayName').trim(), email: optional(text('email')), institution: optional(text('institution')) },
      });
      return data.commit ? `${text('displayName').trim()}’s record is corrected.` : 'Nothing changed, so nothing was written.';
    });
  };

  const end = (event: FormEvent<HTMLFormElement>) => {
    const text = form(event);
    void act('end', async () => {
      await client.users.end(user['@id'], { message: text('message').trim() });
      return `${user.displayName}’s registration has ended.`;
    });
  };

  const restore = (event: FormEvent<HTMLFormElement>) => {
    const text = form(event);
    const answer = text('grants');
    void act('restore', async () => {
      const message = text('message').trim();
      if (!kept?.grants.length) await client.users.restore(user['@id'], { message });
      else if (answer === 'remove') await client.users.restore(user['@id'], { message, grants: 'remove' });
      else await client.users.restore(user['@id'], { message, grants: 'affirm', shown: kept.shown });
      // Taking back an ended registration, ADR-0092: vocabulary-allow: restore
      return `${user.displayName}’s registration is restored.`; // vocabulary-allow: restore
    });
  };

  return (
    <li className="py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-medium">
            {user.displayName}
            {isAgent(user) && <span className={`ml-2 text-xs ${MUTED}`}>agent</span>}
            {self && <span className={`ml-2 text-xs ${MUTED}`}>you</span>}
            {ended && <span className="ml-2 rounded bg-zinc-200 px-1.5 py-0.5 text-xs dark:bg-zinc-800">Registration ended</span>}
          </p>
          <p className={`mt-1 text-sm ${MUTED}`}>
            <span className="break-all">{user.externalId}</span>
            {user.email && <> · {user.email}</>}
            {user.institution && <> · {user.institution}</>}
          </p>
        </div>
        {mode === 'view' && (
          <p className="flex gap-2">
            <button type="button" className={QUIET} onClick={() => open('correct')}>
              Correct
            </button>
            {!ended && !self && (
              <button type="button" className={QUIET} onClick={() => open('end')}>
                End registration
              </button>
            )}
            {ended && (
              <button type="button" className={QUIET} onClick={() => open('restore')}>
                {/* Taking back an ended registration, ADR-0092: vocabulary-allow: restore */}
                Restore registration
              </button>
            )}
          </p>
        )}
      </div>

      {mode === 'correct' && (
        // Keyed by the record, so a read after a refusal fills the form again with the person as they are now.
        <Panel key={JSON.stringify(user)} label={`Correct ${user.displayName}`} onSubmit={correct} busy={busy} problem={problem} submit="Correct" working="Correcting…" cancel={() => setMode('view')}>
          <Field name="displayName" label="Name" defaultValue={user.displayName} required />
          <Field name="email" label="Email" type="email" defaultValue={user.email} hint="Left empty, it is removed." />
          <Field name="institution" label="Institution" defaultValue={user.institution} hint="Left empty, it is removed." />
          {/* For administrators, whose word for who runs the instance it is: vocabulary-allow: operator */}
          <p className={`text-sm ${MUTED}`}>Their ID, and the sign-in provider they use, are changed only by the instance’s operator.</p>
          <Field name="message" label="Reason" hint="Kept with the commit." required />
        </Panel>
      )}

      {mode === 'end' && (
        <Panel label={`End ${user.displayName}’s registration`} onSubmit={end} busy={busy} problem={problem} submit="End registration" working="Ending…" cancel={() => setMode('view')}>
          <p className="text-sm">
            {/* Taking back an ended registration, ADR-0092: vocabulary-allow: restore */}
            The instance then refuses {user.displayName} everything, reading included, through every tool. Their commits, branches and roles stay as they are. You can restore the registration later.
          </p>
          <Field name="message" label="Reason" hint="Everyone registered can read it, and it is never erased: say that the registration ended, not why." required />
        </Panel>
      )}

      {mode === 'restore' && (
        // Taking back an ended registration, ADR-0092: vocabulary-allow: restore
        <Panel label={`Restore ${user.displayName}’s registration`} onSubmit={restore} busy={busy || kept === undefined} problem={problem} submit="Restore registration" working="Restoring…" cancel={() => setMode('view')}>
          {kept === undefined && !problem && <p className={`text-sm ${MUTED}`}>Reading the roles they held…</p>}
          {kept && kept.grants.length === 0 && <p className="text-sm">They hold no role, so they come back as anyone newly registered.</p>}
          {kept && kept.grants.length > 0 && (
            <fieldset className="space-y-2">
              <legend className="text-sm">They held these roles, which come back with the registration unless you remove them:</legend>
              <ul className={`ml-4 list-disc text-sm ${MUTED}`}>
                {kept.grants.map((grant) => (
                  <li key={grant['@id']}>{roleName(grant)}</li>
                ))}
              </ul>
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" name="grants" value="affirm" defaultChecked /> Bring these roles back
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" name="grants" value="remove" /> Remove them all
              </label>
            </fieldset>
          )}
          {kept && kept.services.length > 0 && (
            <p className={`text-sm ${MUTED}`}>
              {kept.services.map((service) => service.displayName).join(', ')} may write for them again once they are back. That does not change here.
            </p>
          )}
          <Field name="message" label="Reason" hint="Everyone registered can read it, and it is never erased." required />
        </Panel>
      )}

      {mode === 'view' && problem && (
        <p role="alert" className="mt-2 text-sm">
          {problem}
        </p>
      )}
    </li>
  );
}

function Panel({ label, onSubmit, busy, problem, submit, working, cancel, children }: { label: string; onSubmit: (event: FormEvent<HTMLFormElement>) => void; busy: boolean; problem?: string; submit: string; working: string; cancel: () => void; children: ReactNode }) {
  return (
    <form onSubmit={onSubmit} aria-label={label} className="mt-3 space-y-3 rounded-md border border-zinc-200 p-4 dark:border-zinc-800">
      {children}
      {problem && (
        <p role="alert" className="text-sm">
          {problem}
        </p>
      )}
      <p className="flex gap-2">
        <button type="submit" className={BUTTON} disabled={busy}>
          {busy ? working : submit}
        </button>
        <button type="button" className={QUIET} onClick={cancel}>
          Cancel
        </button>
      </p>
    </form>
  );
}

function Field({ name, label, hint, type = 'text', defaultValue, required = false }: { name: string; label: string; hint?: string; type?: string; defaultValue?: string; required?: boolean }) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      {hint && <span className={`ml-2 ${MUTED}`}>{hint}</span>}
      <input name={name} type={type} defaultValue={defaultValue} required={required} className={FIELD} autoComplete="off" />
    </label>
  );
}
