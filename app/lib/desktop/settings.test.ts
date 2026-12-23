/**
 * The desktop program's settings file (./settings.ts;
 * docs/desktop-program-plan.md §9 and §12): defaults, checks, a value
 * cleared, the file read and written in a temporary data folder, the remote's
 * change rule. No store.
 */
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SNAPSHOT_BUDGET } from '../api/config';
import { ApiError } from '../api/errors';
import { PROGRAM_RELEASES } from '../api/version';
import { changeRefusal, DEFAULT_PORT, defaultSettings, needsRestart, parseSettings, readSettings, readSettingsForStart, workspacesFolder, writeSettings } from './settings';

const absolute = process.platform === 'win32' ? 'C:\\Users\\amos\\Armature' : '/Users/amos/Armature';
const INSTANCE = { name: 'Armature at Example University', api: 'https://api.armature.example.edu', program: { releases: 'https://mossglenn.github.io/armature/install-desktop.html' } };

const refusalOf = (work: () => unknown): ApiError => {
  try {
    work();
  } catch (err) {
    if (err instanceof ApiError) return err;
    throw err;
  }
  throw new Error('expected a refusal');
};

describe('parseSettings', () => {
  // What an instance gives for the app is kept by every installed app under this rule, so an address the
  // rule refuses (a query, a fragment) makes every instance on that hub one no app can look up (GitHub issue #358).
  it('keeps the address the hub itself gives for the app, and refuses one with a fragment', () => {
    const kept = parseSettings({ instance: { name: 'X', program: { releases: PROGRAM_RELEASES } } });
    expect(kept.instance?.program.releases).toBe(PROGRAM_RELEASES);
    expect(refusalOf(() => parseSettings({ instance: { name: 'X', program: { releases: `${PROGRAM_RELEASES}#installing-it` } } })).details).toMatchObject({ field: 'instance.program.releases' });
  });
  it('fills the defaults: port 3101, the hub’s snapshot budget, not at login', () => {
    expect(parseSettings({})).toEqual({ port: DEFAULT_PORT, snapshots: DEFAULT_SNAPSHOT_BUDGET, startAtLogin: false });
    expect(DEFAULT_PORT).toBe(3101);
  });

  it('keeps what is given, the remote without its trailing slash', () => {
    const settings = parseSettings({ remote: 'https://api.armature.example.edu/', instance: INSTANCE, folder: absolute, port: 3200, snapshots: 5, user: ' amos@example.edu ', startAtLogin: true });
    expect(settings).toEqual({ remote: 'https://api.armature.example.edu', instance: INSTANCE, folder: absolute, port: 3200, snapshots: 5, user: 'amos@example.edu', startAtLogin: true });
  });

  it('refuses each malformed setting, naming the field', () => {
    const cases: Array<[Record<string, unknown>, string]> = [
      [{ remote: 'ftp://example.edu' }, 'remote'],
      [{ remote: 'not a url' }, 'remote'],
      [{ remote: 'https://api.example.edu/?x=1' }, 'remote'],
      [{ folder: 'relative/path' }, 'folder'],
      [{ port: 0 }, 'port'],
      [{ port: 70000 }, 'port'],
      [{ port: '3101' }, 'port'],
      [{ snapshots: -1 }, 'snapshots'],
      [{ snapshots: 1.5 }, 'snapshots'],
      [{ user: '  ' }, 'user'],
      [{ startAtLogin: 'yes' }, 'startAtLogin'],
      [{ instance: { api: 'https://x' } }, 'instance.name'],
      [{ instance: { name: 'X' } }, 'instance.program.releases'],
      [{ token: 'secret' }, 'token'],
    ];
    for (const [given, field] of cases) {
      const err = refusalOf(() => parseSettings(given));
      expect([err.status, err.code, err.details?.field], JSON.stringify(given)).toEqual([400, 'bad_settings', field]);
    }
    expect(refusalOf(() => parseSettings([])).code).toBe('bad_settings');
  });

  it('keeps how the remote knows who calls, header or oidc with its issuer and client id', () => {
    expect(parseSettings({ identity: { resolver: 'header' } }).identity).toEqual({ resolver: 'header' });
    expect(parseSettings({ identity: { resolver: 'oidc', issuer: 'https://login.example.edu/realms/a/', clientId: 'armature-desktop' } }).identity).toEqual({
      resolver: 'oidc',
      issuer: 'https://login.example.edu/realms/a',
      clientId: 'armature-desktop',
    });
    expect(refusalOf(() => parseSettings({ identity: { resolver: 'saml' } })).details?.field).toBe('identity.resolver');
    expect(refusalOf(() => parseSettings({ identity: { resolver: 'oidc', issuer: 'https://x.example.edu' } })).details?.field).toBe('identity.clientId');
    expect(refusalOf(() => parseSettings({ identity: 'oidc' })).details?.field).toBe('identity');
  });

  it('applies a change over the current settings; null clears an optional one and restores a default', () => {
    const current = parseSettings({ remote: 'https://a.example.edu', user: 'amos', port: 3200 });
    expect(parseSettings({ user: null, port: null, snapshots: 3 }, current)).toEqual({ remote: 'https://a.example.edu', port: DEFAULT_PORT, snapshots: 3, startAtLogin: false });
  });
});

describe('the settings file', () => {
  let dataDir: string;
  beforeEach(async () => {
    dataDir = await mkdtemp(join(tmpdir(), 'armature-settings-'));
  });
  afterEach(async () => {
    await rm(dataDir, { recursive: true, force: true });
  });

  it('reads the defaults when there is no file yet', async () => {
    expect(await readSettings(dataDir)).toEqual(defaultSettings());
  });

  it('writes and reads back, with no credential among the keys', async () => {
    const settings = parseSettings({ remote: 'https://api.armature.example.edu', instance: INSTANCE, port: 3102 });
    await writeSettings(dataDir, settings);
    expect(await readSettings(dataDir)).toEqual(settings);
    expect(Object.keys(JSON.parse(await readFile(join(dataDir, 'settings.json'), 'utf8'))).sort()).toEqual(['instance', 'port', 'remote', 'snapshots', 'startAtLogin']);
  });

  it('refuses a file that is not JSON or not valid, naming the file', async () => {
    await writeFile(join(dataDir, 'settings.json'), '{ not json');
    await expect(readSettings(dataDir)).rejects.toMatchObject({ code: 'bad_settings', details: { path: join(dataDir, 'settings.json') } });
    await writeFile(join(dataDir, 'settings.json'), JSON.stringify({ port: 'x' }));
    await expect(readSettings(dataDir)).rejects.toMatchObject({ code: 'bad_settings', details: { field: 'port' } });
  });

  it("reads what it can for a start: a setting it does not know or cannot use is left out and named, the rest stand (the 2026-11-09 review's C12)", async () => {
    expect(await readSettingsForStart(dataDir)).toEqual({ settings: defaultSettings(), problems: [] });
    // A file a later version wrote, and one value gone wrong by hand.
    await writeFile(join(dataDir, 'settings.json'), JSON.stringify({ remote: 'https://api.armature.example.edu', port: 'x', theme: 'dark', snapshots: 4 }));
    const read = await readSettingsForStart(dataDir);
    expect(read.settings).toEqual({ ...defaultSettings(), remote: 'https://api.armature.example.edu', snapshots: 4 });
    expect(read.problems).toHaveLength(2);
    expect(read.problems.join(' ')).toMatch(/port/);
    expect(read.problems.join(' ')).toMatch(/theme is not a setting/);
    // The file is as it was until something is saved.
    expect(JSON.parse(await readFile(join(dataDir, 'settings.json'), 'utf8')).theme).toBe('dark');
  });

  it('moves a file that is not a JSON object aside and starts from the defaults, losing nothing (C12)', async () => {
    for (const [index, text] of ['{ not json', '[1, 2]'].entries()) {
      await writeFile(join(dataDir, 'settings.json'), text);
      const read = await readSettingsForStart(dataDir, () => new Date(Date.UTC(2026, 10, 16, 12, 0, index)));
      expect(read.settings).toEqual(defaultSettings());
      expect(read.problems).toHaveLength(1);
      const aside = `settings.json.unreadable-20261116T12000${index}Z`;
      expect(read.problems[0]).toContain(aside);
      expect(await readFile(join(dataDir, aside), 'utf8')).toBe(text);
    }
    expect(await readdir(dataDir)).not.toContain('settings.json');
  });

  it('writes one at a time: saves sent together all land, the last one standing (C12)', async () => {
    const saves = [3101, 3102, 3103, 3104].map((port) => writeSettings(dataDir, parseSettings({ port })));
    await expect(Promise.all(saves)).resolves.toBeDefined();
    expect((await readSettings(dataDir)).port).toBe(3104);
    expect((await readdir(dataDir)).filter((name) => name.endsWith('.tmp'))).toEqual([]);
  });

  it('keeps the workspaces in the data folder unless a folder is chosen', () => {
    expect(workspacesFolder(dataDir, defaultSettings())).toBe(join(dataDir, 'workspaces'));
    expect(workspacesFolder(dataDir, parseSettings({ folder: absolute }))).toBe(absolute);
  });
});

describe('changes', () => {
  const current = parseSettings({ remote: 'https://a.example.edu', port: 3101 });

  it('refuses another remote while a workspace names this one', () => {
    const next = parseSettings({ remote: 'https://b.example.edu' }, current);
    expect(changeRefusal(current, next, [])).toBeUndefined();
    const refused = changeRefusal(current, next, ['amos_unit-3']);
    expect(refused).toMatchObject({ status: 409, code: 'workspaces_exist', details: { field: 'remote', workspaces: ['amos_unit-3'] } });
    expect(changeRefusal(current, parseSettings({ port: 3102 }, current), ['amos_unit-3'])).toBeUndefined();
    // The first remote is set freely.
    expect(changeRefusal(defaultSettings(), current, ['left-from-before'])).toBeUndefined();
  });

  it('says which changes wait for the hub to start again', () => {
    expect(needsRestart(current, parseSettings({ port: 3102 }, current))).toBe(true);
    expect(needsRestart(current, parseSettings({ startAtLogin: true }, current))).toBe(false);
    expect(needsRestart(current, parseSettings({ instance: INSTANCE }, current))).toBe(false);
  });
});
