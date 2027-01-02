/**
 * The Health tab's own logic (./health.ts): the hub's violations as findings,
 * each with its repair, the operator's commands, and the words for each
 * refusal. No store and no hub: the violations are in the shape
 * lib/api/violations.ts gives them, and the refusals are built as the client
 * builds them from the hub's body, with the codes docs/api.md lists.
 */
import { describe, expect, it } from 'vitest';
import { HubError, type Violation } from '@armatureproject/client';
import { closedWorkspaceCommand, findingsOf, healthBranchGone, healthNeedsReread, healthRefusalWords, repairOf, shellQuote, STORE_RULES, type Finding } from './health';

const violation = (code: string, id: string | undefined, message: string, index = 0): Violation => ({ code, ...(id ? { id } : {}), index, message });
const refused = (status: number, code: string, details: Record<string, unknown> = {}) => new HubError(status, code, `the hub's own words for ${code}`, details);
const on = { branch: 'main', as: 'sub-designer' };

describe('findings', () => {
  it('are one per rule and record, with every message the hub gave for it', () => {
    const found = findingsOf([
      violation('request_without_branch', 'MergeRequest/a', 'names unit-2 as its source'),
      violation('request_without_branch', 'MergeRequest/a', 'names unit-9 as its target'),
      violation('request_without_branch', 'MergeRequest/b', 'names unit-2 as its source'),
    ]);
    expect(found).toEqual([
      { code: 'request_without_branch', id: 'MergeRequest/a', messages: ['names unit-2 as its source', 'names unit-9 as its target'] },
      { code: 'request_without_branch', id: 'MergeRequest/b', messages: ['names unit-2 as its source'] },
    ]);
  });

  it('keep each violation about a branch apart, since it names no record', () => {
    const found = findingsOf([violation('branch_without_owner', undefined, 'Branch unit-4 has no Owner', -1), violation('branch_without_owner', undefined, 'Branch unit-5 has no Owner', -1)]);
    expect(found.map((f) => f.messages)).toEqual([['Branch unit-4 has no Owner'], ['Branch unit-5 has no Owner']]);
  });

  it('put the rules about the whole store first, in the table’s order, then the rest by code and record', () => {
    const found = findingsOf([
      violation('duplicate_sequence', 'ModuleObjective/b', 'b'),
      violation('duplicate_user', 'User/two', 'two'),
      violation('branch_without_owner', undefined, 'unit-4', -1),
      violation('asof_required', 'Attestation/x', 'x'),
      violation('grant_without_branch', 'Grant/g', 'g'),
      violation('duplicate_sequence', 'ModuleObjective/a', 'a'),
    ]);
    expect(found.map((f) => `${f.code} ${f.id ?? ''}`.trim())).toEqual([
      'grant_without_branch Grant/g',
      'branch_without_owner',
      'duplicate_user User/two',
      'asof_required Attestation/x',
      'duplicate_sequence ModuleObjective/a',
      'duplicate_sequence ModuleObjective/b',
    ]);
  });

  it('are none when nothing is found', () => {
    expect(findingsOf([])).toEqual([]);
  });
});

describe('repairs', () => {
  const finding = (code: string, id?: string): Finding => ({ code, ...(id ? { id } : {}), messages: ['the hub’s words'] });

  it('send a grant, a requirement and a branch with no owner to their section of the Access tab', () => {
    expect(repairOf(finding('grant_without_branch', 'Grant/g'), on)).toMatchObject({ kind: 'access', section: 'access-grants' });
    expect(repairOf(finding('requirement_without_branch', 'CheckRequirement/c'), on)).toMatchObject({ kind: 'access', section: 'access-checks' });
    expect(repairOf(finding('branch_without_owner'), on)).toMatchObject({ kind: 'access', section: 'access-owners' });
  });

  it('close a merge request in place', () => {
    expect(repairOf(finding('request_without_branch', 'MergeRequest/a'), on)).toEqual({ kind: 'close', request: 'MergeRequest/a' });
  });

  it('give every rule docs/api.md lists a repair that is not the generic one', () => {
    // The control: an unknown code gets the generic repair, so the assertion below can fail.
    const generic = repairOf(finding('some_new_rule', 'X/1'), on);
    expect(generic.kind).toBe('command');
    for (const code of STORE_RULES) expect(repairOf(finding(code, code === 'branch_without_owner' ? undefined : 'Doc/1'), on), code).not.toEqual(generic);
  });

  it('fill in the operator’s put for a workspace whose branch is gone, the record read and Closed', () => {
    const workspace = { '@id': 'Workspace/w1', '@type': 'Workspace', branch: 'sub-designer_gone', owner: 'User/designer', parent: 'main', status: 'Active' };
    const repair = repairOf(finding('workspace_without_branch', 'Workspace/w1'), { ...on, workspace });
    expect(repair).toMatchObject({ kind: 'command', filled: true });
    const command = repair.kind === 'command' ? repair.command : '';
    expect(command.split('\n')[0]).toBe("docker compose exec -T hub node operator.mjs put - --branch main --as sub-designer --reason 'Close the record of workspace sub-designer_gone, whose branch is gone' <<'EOF'");
    const body = command.split('\n').slice(1, -1).join('\n');
    expect(JSON.parse(body)).toEqual({ ...workspace, status: 'Closed' });
    expect(command.endsWith('\nEOF')).toBe(true);
  });

  it('give a template for the workspace when its record could not be read', () => {
    expect(repairOf(finding('workspace_without_branch', 'Workspace/w1'), on)).toMatchObject({ kind: 'command', filled: false });
  });

  it('give a template for two users under one identity, which a person chooses between', () => {
    const repair = repairOf(finding('duplicate_user', 'User/two'), on);
    expect(repair).toMatchObject({ kind: 'command', filled: false });
    expect(repair.kind === 'command' && repair.command).toBe("docker compose exec -T hub node operator.mjs delete <User/…> --branch main --as sub-designer --reason '<why>'");
  });

  it('give a record older than a rule the put on its own branch, as a template', () => {
    const repair = repairOf(finding('duplicate_sequence', 'ModuleObjective/a'), { branch: 'unit-3', as: 'sub-designer' });
    expect(repair).toMatchObject({ kind: 'command', filled: false });
    expect(repair.kind === 'command' && repair.command).toBe("docker compose exec -T hub node operator.mjs put - --branch unit-3 --as sub-designer --reason '<why>' < record.json");
    expect(repair.kind === 'command' && repair.words).toContain('ModuleObjective/a');
  });
});

describe('the shell', () => {
  it('leaves a plain word alone and quotes anything else, a quote inside included', () => {
    expect(shellQuote('sub-designer')).toBe('sub-designer');
    expect(shellQuote('ada@example.edu')).toBe('ada@example.edu');
    expect(shellQuote('two words')).toBe("'two words'");
    expect(shellQuote("it's $HOME")).toBe(`'it'\\''s $HOME'`);
  });

  it('keeps a record’s quote out of the command line: the record goes in a quoted here-document', () => {
    const command = closedWorkspaceCommand({ '@type': 'Workspace', branch: 'b', linkLabel: "Ada's $(laptop)" }, 'sub-designer');
    expect(command).toContain("<<'EOF'\n");
    expect(command).toContain('"linkLabel": "Ada\'s $(laptop)"');
  });
});

describe('refusals', () => {
  it('say who may close a request, naming its target', () => {
    expect(healthRefusalWords(refused(403, 'forbidden', { permission: 'close_request', branch: 'main', source: 'unit-2' }), 'close')).toBe(
      'Closing this request needs its opener, the owner of the branch it is from, or whoever may merge into main. Give yourself Maintainer of main on the Access tab first.'
    );
    // The target among the branches listed: a role on it, as before.
    expect(healthRefusalWords(refused(403, 'forbidden', { permission: 'close_request', branch: 'unit-3', source: 'unit-2' }), 'close', ['main', 'unit-3'])).toContain('Give yourself Maintainer of unit-3 on the Access tab first.');
  });

  it('send the administrator to every branch when the target is gone, since Access gives no role on it', () => {
    const words = healthRefusalWords(refused(403, 'forbidden', { permission: 'close_request', branch: 'unit-2', source: 'unit-2' }), 'close', ['main', 'unit-3']);
    expect(words).toBe(
      'Closing this request needs its opener, the owner of the branch it is from, or whoever may merge into unit-2. unit-2 is gone, so no role can be given on it: give yourself Maintainer of every branch on the Access tab first.'
    );
    // Branches not yet listed: nothing is known gone, so the role on the target is named.
    expect(healthRefusalWords(refused(403, 'forbidden', { permission: 'close_request', branch: 'unit-2', source: 'unit-2' }), 'close')).toContain('Give yourself Maintainer of unit-2');
  });

  it('say a lost role plainly, and an ended sign-in', () => {
    expect(healthRefusalWords(refused(403, 'forbidden', { permission: 'check_branch', branch: 'main' }), 'check')).toContain('no longer hold the role');
    expect(healthRefusalWords(refused(401, 'invalid_token'), 'check')).toBe('Your sign-in has ended. Sign in again.');
  });

  it('read the findings again after a refusal that means they moved', () => {
    for (const code of ['unknown_ref', 'request_decided', 'not_found', 'store_timeout']) expect(healthNeedsReread(refused(409, code)), code).toBe(true);
    expect(healthNeedsReread(refused(403, 'forbidden'))).toBe(false);
    expect(healthNeedsReread(new Error('offline'))).toBe(false);
  });

  it('go back to main only when the branch is gone, not when a reading timed out', () => {
    expect(healthBranchGone(refused(404, 'unknown_ref'))).toBe(true);
    expect(healthBranchGone(refused(503, 'store_timeout'))).toBe(false);
    expect(healthBranchGone(refused(404, 'not_found'))).toBe(false);
    expect(healthBranchGone(new Error('offline'))).toBe(false);
  });

  it('show an unknown code as the hub said it, and a network failure as no answer', () => {
    expect(healthRefusalWords(refused(500, 'store_error'), 'check')).toBe("The instance refused: the hub's own words for store_error");
    expect(healthRefusalWords(new TypeError('Failed to fetch'), 'check')).toBe('The instance did not answer. Try again in a moment.');
  });
});
