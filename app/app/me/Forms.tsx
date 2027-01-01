import type { FormEvent, ReactNode } from 'react';

/**
 * The pieces the administrator's tabs on /me share (./People.tsx,
 * ./Access.tsx): the classes of a button and a field, a form opened in place
 * with its refusal and its two buttons, and a labelled field. Moved out of
 * People.tsx when the Access tab became the second to use them (GitHub issue
 * #443).
 */

export const MUTED = 'text-zinc-600 dark:text-zinc-400';
export const BUTTON =
  'inline-block rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300';
export const QUIET = 'inline-block rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-900';
export const FIELD = 'mt-1 block w-full rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950';

export function Panel({ label, onSubmit, busy, problem, submit, working, cancel, children }: { label: string; onSubmit: (event: FormEvent<HTMLFormElement>) => void; busy: boolean; problem?: string; submit: string; working: string; cancel: () => void; children: ReactNode }) {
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

export function Field({ name, label, hint, type = 'text', defaultValue, required = false }: { name: string; label: string; hint?: string; type?: string; defaultValue?: string; required?: boolean }) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      {hint && <span className={`ml-2 ${MUTED}`}>{hint}</span>}
      <input name={name} type={type} defaultValue={defaultValue} required={required} className={FIELD} autoComplete="off" />
    </label>
  );
}

/** A labelled choice among `options`, each `[value, words]`. */
export function Choice({ name, label, hint, options, value, defaultValue, onChange }: { name: string; label: string; hint?: string; options: readonly (readonly [string, string])[]; value?: string; defaultValue?: string; onChange?: (value: string) => void }) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      {hint && <span className={`ml-2 ${MUTED}`}>{hint}</span>}
      <select name={name} value={value} defaultValue={value === undefined ? defaultValue : undefined} onChange={onChange && ((event) => onChange(event.target.value))} required className={FIELD}>
        {options.map(([option, words]) => (
          <option key={option} value={option}>
            {words}
          </option>
        ))}
      </select>
    </label>
  );
}
