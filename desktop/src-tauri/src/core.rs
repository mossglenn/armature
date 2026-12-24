//! The core as the shell runs it (docs/desktop-program-plan.md §5 and §9; ADR-0069 decisions 2 to
//! 4): Node as the sidecar `armature-node` with the core's bundle and the program's version as its
//! arguments (`sidecar_arguments`), spoken to in JSON lines over its standard input and output.
//!
//! The shell starts the hub itself: `start` with the data folder and the pairing key the keychain
//! kept, then, when the remote signs people in, `credential` with the refresh token the keychain
//! keeps for that remote. A pairing key the core drew comes back in the reply and goes to the
//! keychain; a rotated refresh token comes as an event and goes there too. The pages ask through
//! `core_request` (lib.rs), which forwards only what `relay::allowed_from_webview` allows.
//!
//! Quitting sends `stop`, waits up to five seconds for the hub to close and the folder's lock to be
//! released, then ends the sidecar: the core stays alive after `stop` (a paused hub), and only its
//! input's end or a kill ends it. A core that does not answer is killed and leaves its lock, which
//! the next start takes over (ADR-0069 decision 4). An update ends the core the same way before it
//! installs (`end_for_update`; update.rs).
//!
//! A push, an update, a create, a link, an unlink, a removal or an action on a merge request in flight (`ACTIONS`) finishes first: quitting
//! waits up to `ACTION_WAIT` for it, an update's install the same before it ends the core (and gives
//! up instead), and the pages hold the install button while one runs, since the core's `stop` closes
//! the hub at once and a push cut off is recovered only at the next start (the 2026-11-09 review's S3
//! and R10). macOS's own quit, which ends the event loop without asking, sends `stop` and ends the
//! process on the main thread the same way, bounded (`stop_before_exit`; the review's S2).
//!
//! The core's environment is cleared and only `KEPT_ENVIRONMENT` passed (the code review of
//! 2026-11-09, S1): the core reads no setting from it, and Node's own variables stay outside. Node
//! runs with `--use-system-ca` (`sidecar_arguments`; the review's S7), so the certificate authorities
//! the machine trusts, an institution's TLS inspection among them, are trusted beside Node's own
//! list, as the browser that reached the instance trusts them; `NODE_EXTRA_CA_CERTS` still adds one.

use std::collections::{HashMap, VecDeque};
use std::ffi::OsString;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering::SeqCst};
use std::sync::Mutex;
use std::time::{Duration, Instant};

use serde::Serialize;
use serde_json::{json, Value};
use tauri::path::BaseDirectory;
use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_opener::OpenerExt;
use tauri_plugin_shell::process::{CommandChild, CommandEvent};
use tauri_plugin_shell::ShellExt;
use tokio::sync::oneshot;

use crate::keychain;
use crate::logs::LogFiles;
use crate::relay::{self, EventAction, LineBuffer};

/// How many of the latest log lines the shell keeps for the log page, which may open after them.
pub const RECENT_LINES: usize = 500;

/// How long quitting waits for the core to stop the hub before ending it.
pub const STOP_WAIT: Duration = Duration::from_secs(5);

/// How long quitting, and an update about to end the core, wait for an action in flight to finish.
pub const ACTION_WAIT: Duration = Duration::from_secs(30);

/// How long ending the program waits for the keychain calls still queued (keychain.rs), a rotated
/// refresh token's write among them, which would otherwise be lost and the person asked to sign in.
pub const KEYCHAIN_WAIT: Duration = Duration::from_secs(5);

const KEYCHAIN_LEFT: &str = "The program ends with a keychain call still waiting (a system prompt unanswered?); if a sign-in was not kept, the app asks for one at its next start";

/// Waits on this thread, up to `KEYCHAIN_WAIT`, for the queued keychain calls; whether they finished.
fn keychain_settled_here() -> bool {
    let deadline = Instant::now() + KEYCHAIN_WAIT;
    while keychain::waiting() > 0 && Instant::now() < deadline {
        std::thread::sleep(Duration::from_millis(25));
    }
    keychain::waiting() == 0
}

/// `keychain_settled_here` for a task on the runtime.
async fn keychain_settled() -> bool {
    let deadline = tokio::time::Instant::now() + KEYCHAIN_WAIT;
    while keychain::waiting() > 0 && tokio::time::Instant::now() < deadline {
        tokio::time::sleep(Duration::from_millis(25)).await;
    }
    keychain::waiting() == 0
}

/// The requests that change a workspace or its remote, the core's long actions
/// (app/lib/desktop/core.ts): the hub is not stopped under one, and the pages hold the install
/// button while one runs (the module's header).
pub const ACTIONS: &[&str] = &["create", "link", "unlink", "push", "bringIn", "openMergeRequest", "mergeMergeRequest", "closeMergeRequest", "remove"];

/// Whether a request is one of `ACTIONS`.
pub fn is_action(request_type: &str) -> bool {
    ACTIONS.contains(&request_type)
}

/// An action named for the middle of a sentence: "the push", "the update".
pub fn describe(action: &str) -> &'static str {
    match action {
        "create" => "the workspace being created",
        "link" => "the linking of a workspace",
        "unlink" => "the unlinking of a workspace",
        "push" => "the push",
        "bringIn" => "the update",
        "openMergeRequest" => "the opening of a merge request",
        "mergeMergeRequest" => "the merge",
        "closeMergeRequest" => "the closing of a merge request",
        "remove" => "the removal",
        _ => "the action",
    }
}

/// Node's arguments: `--use-system-ca`, so the machine's trusted certificate authorities are trusted
/// beside Node's own list (the module's header; the review's S7), then the core's bundle, then the
/// core's one argument, this program's version, which its hub names in `GET /discover` (ADR-0094
/// decision 7; app/desktop.ts). No secret is ever an argument: other processes can read them.
pub fn sidecar_arguments(script: &str, version: &str) -> [String; 4] {
    ["--use-system-ca".to_string(), script.to_string(), "--version".to_string(), version.to_string()]
}

/// What the shell knows of the core and its hub; what `shell_state` answers the pages.
#[derive(Clone, Serialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct ShellState {
    pub core: &'static str,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub started: Option<Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub data_dir: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub log_dir: Option<String>,
    /// The remote the last `armature://connect` link named, kept so a page opened after the link
    /// (a cold launch by the link) still sees it; the connect page clears nothing, it confirms.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub link: Option<String>,
    /// The workspace's action the last `armature://workspace/<name>/<action>` link asked for (GitHub
    /// issue #176), kept as `link` is, for a page opened after a cold launch by the link.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub workspace_link: Option<crate::relay::WorkspaceLink>,
    /// An update the release channel offers, and how its install is going (update.rs).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub update: Option<crate::update::UpdateState>,
    /// The actions in flight (`ACTIONS`), oldest first, while there are any: the pages hold the
    /// install button for them.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub actions: Vec<String>,
    /// The system's start-at-login entry as the shell last left it (login.rs; the review's R10).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub login_entry: Option<crate::login::LoginEntry>,
}

/// What a kept credential belongs to: a remote that signs people in, the provider it names and
/// the program's client id there.
#[derive(Clone, Debug, PartialEq)]
pub struct Binding {
    pub remote: String,
    pub issuer: String,
    pub client_id: String,
}

impl Binding {
    pub fn account(&self) -> String {
        keychain::refresh_account(&self.remote, &self.issuer, &self.client_id)
    }
}

/// The binding a reply names, or None when it names no remote that signs people in: `start`'s
/// reply once the hub runs (`remote`, `resolver`, `issuer`, `clientId`), or the settings inside a
/// reply (`connect`'s, and `start`'s before the hub can run).
pub fn binding_of(body: &Value) -> Option<Binding> {
    let text = |value: &Value| value.as_str().filter(|s| !s.is_empty()).map(str::to_string);
    if body["resolver"] == "oidc" {
        return Some(Binding { remote: text(&body["remote"])?, issuer: text(&body["issuer"])?, client_id: text(&body["clientId"])? });
    }
    let settings = &body["settings"];
    if settings["identity"]["resolver"] == "oidc" {
        return Some(Binding {
            remote: text(&settings["remote"])?,
            issuer: text(&settings["identity"]["issuer"])?,
            client_id: text(&settings["identity"]["clientId"])?,
        });
    }
    None
}

#[derive(Default)]
pub struct Core {
    child: Mutex<Option<CommandChild>>,
    pending: Mutex<HashMap<u64, oneshot::Sender<Value>>>,
    /// The requests in flight that are `ACTIONS`, by id, in the order sent.
    actions: Mutex<Vec<(u64, String)>>,
    next_id: AtomicU64,
    lines: Mutex<LineBuffer>,
    state: Mutex<ShellState>,
    /// The remote the settings name and, when it signs people in, its provider and the program's
    /// client there, from `start`'s reply and `connect`'s: what the keychain's refresh token is kept
    /// under and sent back with (the review's C6).
    binding: Mutex<Option<Binding>>,
    /// Set when the keychain could not be read at this start: what is drawn meanwhile is kept in
    /// memory only, so a value the keychain still holds is not overwritten (the review's S5).
    keychain_unreadable: AtomicBool,
    data_dir: Mutex<Option<PathBuf>>,
    logs: Mutex<Option<LogFiles>>,
    /// The latest log lines, as the page receives them, for a log page opened after them.
    recent: Mutex<VecDeque<Value>>,
    /// The pairing key in force: the keychain's, or the one the core drew or reset to, kept here
    /// too so the pairing page works when the keychain cannot be written.
    local_token: Mutex<Option<String>>,
    quitting: AtomicBool,
    /// Set as the core's process ends, before anything else is done about it.
    core_exited: AtomicBool,
    /// Set while an update ends the core to install itself, so its end is not taken for a failure.
    updating: AtomicBool,
    /// Set just before the shell exits, so its own exit is not taken for a request to quit.
    pub exiting: AtomicBool,
}

impl Core {
    pub fn state(&self) -> ShellState {
        self.state.lock().unwrap().clone()
    }

    /// The actions in flight, oldest first.
    pub fn actions_in_flight(&self) -> Vec<String> {
        self.actions.lock().unwrap().iter().map(|(_, action)| action.clone()).collect()
    }

    /// Takes a reply's waiting sender; whether the request was an action, so the state is refreshed.
    fn settle(&self, id: u64) -> (Option<oneshot::Sender<Value>>, bool) {
        let tx = self.pending.lock().unwrap().remove(&id);
        let mut actions = self.actions.lock().unwrap();
        let was_action = actions.iter().position(|(sent, _)| *sent == id).map(|at| actions.remove(at)).is_some();
        (tx, was_action)
    }

    pub fn recent_lines(&self) -> Vec<Value> {
        self.recent.lock().unwrap().iter().cloned().collect()
    }

    pub fn local_token(&self) -> Option<String> {
        self.local_token.lock().unwrap().clone()
    }

    fn remember(&self, line: &Value) {
        let mut recent = self.recent.lock().unwrap();
        if recent.len() == RECENT_LINES {
            recent.pop_front();
        }
        recent.push_back(line.clone());
    }
}

pub(crate) fn set_state(app: &AppHandle, update: impl FnOnce(&mut ShellState)) {
    let core = app.state::<Core>();
    update(&mut core.state.lock().unwrap());
    crate::tray::refresh(app);
    let _ = app.emit("core-event", json!({ "event": "shell" }));
}

/// A connect link's remote: kept in the state, announced to the page, and the window brought forward.
pub fn linked(app: &AppHandle, remote: String) {
    say(app, "info", &format!("A link asked to connect to {remote}"));
    set_state(app, |s| s.link = Some(remote.clone()));
    let _ = app.emit("core-event", json!({ "event": "deep-link", "remote": remote }));
    crate::tray::show_window(app);
}

/// A tool's hand-over (GitHub issue #176): the workspace's action kept in the state, announced to the page,
/// which opens that workspace with the action filled in, and the window brought forward. Nothing is
/// done here: the person does it on the page.
pub fn workspace_linked(app: &AppHandle, link: crate::relay::WorkspaceLink) {
    say(app, "info", &format!("A link asked for {} on the workspace {}", link.action, link.workspace));
    set_state(app, |s| s.workspace_link = Some(link.clone()));
    let mut event = json!({ "event": "workspace-link", "workspace": link.workspace, "action": link.action });
    if let Some(message) = &link.message {
        event["message"] = json!(message);
    }
    let _ = app.emit("core-event", event);
    crate::tray::show_window(app);
}

/// A link of either kind, as the system handed it over: a connect link, a workspace's action, or nothing.
pub fn opened_link(app: &AppHandle, url: &str) {
    if let Some(remote) = crate::relay::connect_remote(url) {
        linked(app, remote);
    } else if let Some(link) = crate::relay::workspace_action(url) {
        workspace_linked(app, link);
    }
}

/// A line in the log files and on the log page, in the shell's own words.
pub fn say(app: &AppHandle, level: &str, line: &str) {
    let core = app.state::<Core>();
    if let Some(logs) = core.logs.lock().unwrap().as_mut() {
        logs.write(level, line);
    }
    let event = json!({ "event": "log", "level": level, "line": line, "from": "shell" });
    core.remember(&event);
    let _ = app.emit("core-event", event);
}

/// The environment variables the shell passes to the core; everything else is cleared (the code
/// review of 2026-11-09, S1). The core itself reads none of its settings from the environment (they
/// come over the channel), but Node reads `NODE_OPTIONS` and `NODE_TLS_REJECT_UNAUTHORIZED`, which
/// on a developer's machine would open a debugger in the process that holds the tokens, or turn
/// off certificate checks toward the remote and the identity provider. What is kept: the home
/// folder, which `os.homedir()` reads for the synced-folder warning (`app/lib/desktop/folder.ts`);
/// the folders the OneDrive client names, which the same warning reads; `SystemRoot`, without which
/// Node on Windows cannot open a socket; the temporary folder; and `NODE_EXTRA_CA_CERTS`, the one
/// Node setting kept, since it adds a certificate authority rather than removing a check, and is
/// how the program reaches an instance behind an institution's TLS inspection until the carried
/// Node trusts the system's store (the review's S7).
const KEPT_ENVIRONMENT: &[&str] = &[
    "HOME",
    "USERPROFILE",
    "TMPDIR",
    "TEMP",
    "TMP",
    "SystemRoot",
    "OneDrive",
    "OneDriveCommercial",
    "OneDriveConsumer",
    "NODE_EXTRA_CA_CERTS",
];

/// The variables of `all` the core receives: those `KEPT_ENVIRONMENT` names, matched without regard
/// to case, since Windows names them so. A name that is not Unicode is not one of them.
fn kept_environment<I: IntoIterator<Item = (OsString, OsString)>>(all: I) -> Vec<(OsString, OsString)> {
    all.into_iter()
        .filter(|(name, _)| {
            name.to_str()
                .is_some_and(|name| KEPT_ENVIRONMENT.iter().any(|kept| kept.eq_ignore_ascii_case(name)))
        })
        .collect()
}

/// Starts the sidecar and the hub: at setup, and again after an update that failed to install.
pub fn launch(app: &AppHandle) -> Result<(), String> {
    let core = app.state::<Core>();
    let data_dir = app.path().app_local_data_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&data_dir).map_err(|e| format!("{}: {e}", data_dir.display()))?;
    let log_dir = app.path().app_log_dir().map_err(|e| e.to_string())?;
    *core.logs.lock().unwrap() = Some(LogFiles::open(log_dir.clone()));
    *core.data_dir.lock().unwrap() = Some(data_dir.clone());
    set_state(app, |s| {
        s.core = "starting";
        s.data_dir = Some(data_dir.display().to_string());
        s.log_dir = Some(log_dir.display().to_string());
    });

    // Windows: Tauri resolves resources with the extended-length prefix (\\?\C:\...), which Node
    // cannot load as its entry script; dunce gives the plain path (ADR-0069 decision 6).
    let script = app.path().resolve("core/desktop.mjs", BaseDirectory::Resource).map_err(|e| e.to_string())?;
    let script = dunce::simplified(&script).to_string_lossy().to_string();
    let (mut rx, child) = app
        .shell()
        .sidecar("armature-node")
        .map_err(|e| e.to_string())?
        .args(sidecar_arguments(&script, &app.package_info().version.to_string()))
        .env_clear()
        .envs(kept_environment(std::env::vars_os()))
        .spawn()
        .map_err(|e| e.to_string())?;
    say(app, "info", &format!("The core started (process {})", child.pid()));
    core.core_exited.store(false, SeqCst);
    core.updating.store(false, SeqCst);
    *core.child.lock().unwrap() = Some(child);

    let handle = app.clone();
    tauri::async_runtime::spawn(async move {
        while let Some(event) = rx.recv().await {
            match event {
                CommandEvent::Stdout(bytes) => {
                    let lines = handle.state::<Core>().lines.lock().unwrap().push(&String::from_utf8_lossy(&bytes));
                    for line in lines {
                        on_line(&handle, &line);
                    }
                }
                CommandEvent::Stderr(bytes) => {
                    for line in String::from_utf8_lossy(&bytes).lines().filter(|l| !l.trim().is_empty()) {
                        say(&handle, "error", line);
                    }
                }
                CommandEvent::Terminated(payload) => {
                    on_terminated(&handle, payload.code);
                    break;
                }
                CommandEvent::Error(err) => say(&handle, "error", &format!("The core's pipe failed: {err}")),
                _ => {}
            }
        }
    });

    let handle = app.clone();
    tauri::async_runtime::spawn(async move { start_hub(&handle).await });
    Ok(())
}

/// Sends a request and waits for its reply; an error when the core is gone.
pub async fn ask(app: &AppHandle, mut request: Value) -> Result<Value, String> {
    let core = app.state::<Core>();
    let id = core.next_id.fetch_add(1, SeqCst) + 1;
    request["id"] = json!(id);
    let (tx, rx) = oneshot::channel();
    core.pending.lock().unwrap().insert(id, tx);
    let action = request["type"].as_str().filter(|t| is_action(t)).map(str::to_string);
    if let Some(action) = &action {
        core.actions.lock().unwrap().push((id, action.clone()));
        refresh_actions(app);
    }
    let mut line = request.to_string();
    line.push('\n');
    let written = match core.child.lock().unwrap().as_mut() {
        Some(child) => child.write(line.as_bytes()).map_err(|e| e.to_string()),
        None => Err("The core is not running".to_string()),
    };
    if let Err(err) = written {
        if core.settle(id).1 {
            refresh_actions(app);
        }
        return Err(err);
    }
    rx.await.map_err(|_| "The core ended before it answered".to_string())
}

/// The state's list of actions brought up to date with the core's, and the pages told.
fn refresh_actions(app: &AppHandle) {
    let actions = app.state::<Core>().actions_in_flight();
    set_state(app, |s| s.actions = actions);
}

/// Waits up to `ACTION_WAIT` for the actions in flight to finish, saying so, since the hub stops
/// next; `Err` names the first of them when they did not, for the caller to say what it does then.
pub async fn await_actions(app: &AppHandle) -> Result<(), &'static str> {
    let core = app.state::<Core>();
    let Some(first) = core.actions_in_flight().into_iter().next() else { return Ok(()) };
    let first = describe(&first);
    say(app, "info", &format!("Waiting for {first} to finish before the hub stops"));
    let deadline = tokio::time::Instant::now() + ACTION_WAIT;
    while !core.actions_in_flight().is_empty() {
        if tokio::time::Instant::now() >= deadline {
            return Err(first);
        }
        tokio::time::sleep(Duration::from_millis(100)).await;
    }
    Ok(())
}

/// `start`, then the keychain's refresh token for the remote it names; the shell's state follows.
pub async fn start_hub(app: &AppHandle) {
    let core = app.state::<Core>();
    // The core itself is gone (it ended unexpectedly): asking it to start could only fail, and until
    // 2026-11-16 the one way back was to quit the program (the 2026-11-09 review's S10). It is
    // launched again, and the launch starts the hub.
    if core.child.lock().unwrap().is_none() && core.core_exited.load(SeqCst) && !core.quitting.load(SeqCst) && !core.updating.load(SeqCst) {
        say(app, "info", "The core had ended; starting it again");
        return relaunch(app);
    }
    let Some(data_dir) = core.data_dir.lock().unwrap().clone() else { return };
    set_state(app, |s| {
        s.core = "starting";
        s.actions.clear();
    });
    let mut request = json!({ "type": "start", "dataDir": data_dir.display().to_string() });
    core.keychain_unreadable.store(false, SeqCst);
    match keychain::local_token().await {
        Ok(Some(token)) => {
            *core.local_token.lock().unwrap() = Some(token.clone());
            request["localToken"] = json!(token);
        }
        Ok(None) => {}
        // Not "no entry": the keychain may hold a value it cannot give just now (a keyring not yet
        // unlocked when the program starts hidden at login). What this start draws is used and not
        // written, so the kept value is still there at the next start and the paired tools work again.
        Err(err) => {
            core.keychain_unreadable.store(true, SeqCst);
            say(app, "warn", &format!("The keychain could not be read ({err}); a pairing key is made for this start only and is not kept, so paired tools need it again until the keychain can be read"));
        }
    }
    let reply = match ask(app, request).await {
        Ok(reply) => reply,
        Err(err) => return set_state(app, |s| { s.core = "failed"; s.error = Some(err); }),
    };
    let body = reply["body"].clone();
    if reply["status"] != 200 {
        let message = body["message"].as_str().unwrap_or("The core could not start the hub").to_string();
        say(app, "error", &message);
        return set_state(app, |s| { s.core = "failed"; s.error = Some(message); s.started = None; });
    }
    if let Some(token) = body["localToken"].as_str() {
        *core.local_token.lock().unwrap() = Some(token.to_string());
        if !core.keychain_unreadable.load(SeqCst) {
            if let Err(err) = keychain::keep_local_token(token.to_string()).await {
                say(app, "warn", &format!("The pairing key could not be kept in the keychain ({err}); a new one is made at the next start"));
            }
        }
    }
    let binding = binding_of(&body);
    *core.binding.lock().unwrap() = binding.clone();
    let running = body["started"] == true;
    set_state(app, |s| {
        s.core = if running { "running" } else { "stopped" };
        s.error = None;
        s.started = Some(relay::without_local_token(body.clone()));
    });
    // Every `start` reply carries the settings, a hub that started as one that did not (since the
    // program's 0.1.4; before it only the latter did, so an ordinary start left the entry as it was).
    crate::login::follow(app, &body["settings"]);
    if body["resolver"] == "oidc" {
        if let Some(binding) = binding {
            send_credential(app, &binding).await;
        }
    }
}

/// The keychain's refresh token for the remote and its provider, sent to the core (`credential`)
/// with the provider and the client it was kept under, which the core holds against its settings.
/// An entry of the earlier form, under the remote's address alone, is removed and not sent.
///
/// Sent with no token too, when the keychain holds none or cannot be read (since 0.2.1): the core
/// holds the tools of its first start under oidc until this request, so that none asks who the
/// owner is before the credential arrives, and the request with none is what starts them waiting
/// for the sign-in (0.2.1's rehearsal; app/lib/desktop/core.ts, `credentialSettled`).
async fn send_credential(app: &AppHandle, binding: &Binding) {
    let _ = keychain::forget_refresh_token(keychain::legacy_refresh_account(&binding.remote)).await;
    let token = match keychain::refresh_token(binding.account()).await {
        Ok(token) => token,
        Err(err) => {
            say(app, "warn", &format!("The keychain could not be read ({err}); sign in again"));
            None
        }
    };
    match ask(app, credential_request(binding, token)).await {
        Ok(reply) if reply["status"] == 200 => {
            if reply["body"]["signedIn"] == true {
                set_state(app, |s| {
                    if let Some(started) = s.started.as_mut() {
                        started["signedIn"] = json!(true);
                    }
                });
            }
        }
        Ok(reply) => say(app, "warn", reply["body"]["message"].as_str().unwrap_or("The core refused the kept credential")),
        Err(err) => say(app, "warn", &err),
    }
}

/// The `credential` request: the binding, with the kept refresh token when there is one.
fn credential_request(binding: &Binding, token: Option<String>) -> Value {
    let mut request = json!({ "type": "credential", "remote": binding.remote, "issuer": binding.issuer, "clientId": binding.client_id });
    if let Some(token) = token {
        request["refreshToken"] = json!(token);
    }
    request
}

/// `stop`: the hub closes and the folder's lock is released; the core stays for a later start.
pub async fn stop_hub(app: &AppHandle) -> Result<(), String> {
    let reply = ask(app, json!({ "type": "stop" })).await?;
    if reply["status"] != 200 {
        return Err(reply["body"]["message"].as_str().unwrap_or("The core could not stop the hub").to_string());
    }
    set_state(app, |s| {
        s.core = "stopped";
        if let Some(started) = s.started.as_mut() {
            started["started"] = json!(false);
        }
    });
    Ok(())
}

/// What the shell does after the core answers a page's request: the keychain follows the remote,
/// a sign-out and a new pairing key. A keychain that refuses is returned as a sentence for the
/// page, which the reply then carries as `keychain`: the page said "signed out" or showed a new
/// pairing key, and the person must know when the keychain still holds the old one (the
/// review's S4 and S5). Each keychain call waits behind those already queued (keychain.rs), so a
/// sign-out's removal follows any rotated token the core told of before it.
pub async fn after_reply(app: &AppHandle, request_type: &str, reply: &Value) -> Option<String> {
    if reply["status"] != 200 {
        return None;
    }
    let core = app.state::<Core>();
    let told = |line: String| {
        say(app, "warn", &line);
        Some(line)
    };
    match request_type {
        "connect" => {
            let next = binding_of(&reply["body"]);
            let before = std::mem::replace(&mut *core.binding.lock().unwrap(), next.clone());
            // The remote or its provider changed: the credential for what was left is no longer wanted.
            match before {
                Some(before) if Some(&before) != next.as_ref() => match keychain::forget_refresh_token(before.account()).await {
                    Ok(()) => None,
                    Err(err) => told(format!("The sign-in kept for {} could not be removed from the keychain ({err}); remove it there yourself", before.remote)),
                },
                _ => None,
            }
        }
        "settings" => {
            crate::login::follow(app, &reply["body"]["settings"]);
            None
        }
        "signOut" => {
            // Cloned on its own line, so the lock is not held across the wait for the keychain.
            let binding = core.binding.lock().unwrap().clone();
            match binding {
                Some(binding) => match keychain::forget_refresh_token(binding.account()).await {
                    Err(err) => told(format!("You are signed out for now, but the sign-in kept in the keychain could not be removed ({err}), so the app will be signed in again at its next start; remove it in the keychain, or sign out again")),
                    Ok(()) => None,
                },
                None => None,
            }
        }
        "resetPairing" => {
            let token = reply["body"]["localToken"].as_str()?;
            *core.local_token.lock().unwrap() = Some(token.to_string());
            match keychain::keep_local_token(token.to_string()).await {
                Ok(()) => None,
                Err(err) => told(format!("The new pairing key is in use now, but it could not be kept in the keychain ({err}), so the old key returns at the app's next start; make a new one again once the keychain can be written")),
            }
        }
        _ => None,
    }
}

fn on_line(app: &AppHandle, line: &str) {
    let Ok(message) = serde_json::from_str::<Value>(line) else {
        return say(app, "warn", &format!("The core wrote a line that is not JSON: {line}"));
    };
    let core = app.state::<Core>();
    // Once the program is ending, the main thread may be waiting on the core: only the log file is
    // written, since the tray and the page are reached through that thread.
    if core.exiting.load(SeqCst) {
        if relay::classify(&message) == EventAction::LogAndForward {
            if let Some(logs) = core.logs.lock().unwrap().as_mut() {
                logs.write(message["level"].as_str().unwrap_or("info"), message["line"].as_str().unwrap_or(""));
            }
        }
        if let Some((Some(tx), _)) = message.get("id").and_then(Value::as_u64).map(|id| core.settle(id)) {
            let _ = tx.send(message);
        }
        return;
    }
    if let Some(id) = message.get("id") {
        match id.as_u64().map(|id| core.settle(id)) {
            Some((Some(tx), was_action)) => {
                let _ = tx.send(message);
                if was_action {
                    refresh_actions(app);
                }
            }
            _ => say(app, "warn", &format!("The core answered a request the shell did not send: {line}")),
        }
        return;
    }
    match relay::classify(&message) {
        // Queued, not waited for: a keychain prompt holds the write, not this reader and every reply
        // behind it (the 2026-11-09 review's S10; keychain.rs).
        EventAction::KeepCredential(token) => {
            let binding = core.binding.lock().unwrap().clone();
            match binding {
                Some(binding) => {
                    let handle = app.clone();
                    keychain::keep_refresh_token(binding.account(), token, move |err| {
                        say(&handle, "warn", &format!("The credential could not be kept in the keychain ({err}); sign in again at the next start"));
                    });
                }
                None => say(app, "warn", "A sign-in arrived before the instance was known; it is not kept"),
            }
        }
        EventAction::OpenAndForward(url) => {
            if let Err(err) = app.opener().open_url(&url, None::<&str>) {
                say(app, "error", &format!("The browser could not be opened ({err}); open this address yourself: {url}"));
            }
            let _ = app.emit("core-event", message);
        }
        EventAction::ForgetCredentialAndForward => {
            if let Some(binding) = core.binding.lock().unwrap().clone() {
                keychain::forget_refresh_token_later(binding.account());
            }
            let _ = app.emit("core-event", message);
        }
        EventAction::LogAndForward => {
            if let Some(logs) = core.logs.lock().unwrap().as_mut() {
                logs.write(message["level"].as_str().unwrap_or("info"), message["line"].as_str().unwrap_or(""));
            }
            core.remember(&message);
            let _ = app.emit("core-event", message);
        }
        EventAction::HubAndForward => {
            let running = message["state"] == "running";
            set_state(app, |s| s.core = if running { "running" } else { "stopped" });
            let _ = app.emit("core-event", message);
        }
        EventAction::Forward => {
            let _ = app.emit("core-event", message);
        }
        EventAction::Drop => {}
    }
}

fn on_terminated(app: &AppHandle, code: Option<i32>) {
    let core = app.state::<Core>();
    core.core_exited.store(true, SeqCst);
    core.child.lock().unwrap().take();
    // Every request waiting on the core learns it is gone.
    core.pending.lock().unwrap().clear();
    core.actions.lock().unwrap().clear();
    if core.exiting.load(SeqCst) || core.updating.load(SeqCst) {
        return;
    }
    if core.quitting.load(SeqCst) {
        core.exiting.store(true, SeqCst);
        // The last of its lines are read: a rotated token they told of is kept before the end.
        if !keychain_settled_here() {
            if let Some(logs) = core.logs.lock().unwrap().as_mut() {
                logs.write("warn", KEYCHAIN_LEFT);
            }
        }
        return app.exit(0);
    }
    // The system ending the session takes the core before the shell, which follows at once: that is
    // an end, logged as one. The state still says the core is gone, should the shell outlive it.
    let (level, message) = if ended_by_the_system(code, cfg!(windows)) {
        ("info", "The system ended the core as the session ended (a logoff or a shutdown); open the app again to go on".to_string())
    } else {
        ("error", format!("The core ended unexpectedly (exit code {}); start the hub again from the window", code.map_or("none".to_string(), |c| c.to_string())))
    };
    say(app, level, &message);
    set_state(app, |s| { s.core = "failed"; s.error = Some(message); s.actions.clear(); });
}

/// `DBG_TERMINATE_PROCESS`, the exit code of a process Windows ends itself at a logoff or a shutdown.
const DBG_TERMINATE_PROCESS: i32 = 0x4001_0004;

/// Whether the core's exit code says the system ended it with the session, not that it failed.
/// Windows ends the sidecar before the shell hears of the logoff, so until 0.1.2 every logoff and
/// shutdown left "The core ended unexpectedly (exit code 1073807364)" in the log, an error for an
/// ordinary end (seen on the Windows PC, 2026-11-11). The code means nothing on another system.
fn ended_by_the_system(code: Option<i32>, windows: bool) -> bool {
    windows && code == Some(DBG_TERMINATE_PROCESS)
}

/// The last chance when the program ends without asking (macOS's quit, the Apple Event Cmd-Q
/// sends, ends the event loop with `Exit` and no `ExitRequested`). This runs on the main thread,
/// which the tray and the page need, so it cannot await a reply through the runtime: it does what
/// `quit` does, step by step, watching the shared state instead. An action in flight finishes first,
/// up to `ACTION_WAIT`; then `stop` is written, and its reply, which the reader task takes off the
/// pending map from its own thread, waited for up to `STOP_WAIT`, so the hub closes and the folder's
/// lock is released (ADR-0069 decision 4); then the process is ended, so none outlives the program
/// (the 2026-11-09 review's S2: closing its input alone left a core that had not ended in time
/// running, with only a log line). Nothing to do when `quit` already ran.
pub fn stop_before_exit(app: &AppHandle) {
    let core = app.state::<Core>();
    if core.exiting.swap(true, SeqCst) {
        return;
    }
    let log = |level: &str, line: &str| {
        if let Some(logs) = core.logs.lock().unwrap().as_mut() {
            logs.write(level, line);
        }
    };
    let wait_while = |condition: &dyn Fn() -> bool, at_most: Duration| {
        let deadline = Instant::now() + at_most;
        while condition() && Instant::now() < deadline {
            std::thread::sleep(Duration::from_millis(25));
        }
    };
    log("info", "The app is ending; the core stops the hub and releases the lock");
    if let Some(first) = core.actions_in_flight().into_iter().next() {
        let first = describe(&first);
        log("info", &format!("Waiting for {first} to finish before the hub stops"));
        wait_while(&|| !core.actions_in_flight().is_empty(), ACTION_WAIT);
        if !core.actions_in_flight().is_empty() {
            log("warn", &format!("The hub stops with {first} still running after {} seconds; a push is recovered at the next start", ACTION_WAIT.as_secs()));
        }
    }
    let id = core.next_id.fetch_add(1, SeqCst) + 1;
    let (tx, _unread) = oneshot::channel();
    core.pending.lock().unwrap().insert(id, tx);
    let mut line = json!({ "type": "stop", "id": id }).to_string();
    line.push('\n');
    let written = core.child.lock().unwrap().as_mut().is_some_and(|child| child.write(line.as_bytes()).is_ok());
    if written {
        wait_while(&|| core.pending.lock().unwrap().contains_key(&id) && !core.core_exited.load(SeqCst), STOP_WAIT);
        if core.pending.lock().unwrap().contains_key(&id) && !core.core_exited.load(SeqCst) {
            log("warn", "The core did not stop the hub in time; it is ended, and the next start takes over its lock");
        }
    }
    if let Some(child) = core.child.lock().unwrap().take() {
        let _ = child.kill();
    }
    wait_while(&|| !core.core_exited.load(SeqCst), Duration::from_secs(1));
    if !keychain_settled_here() {
        log("warn", KEYCHAIN_LEFT);
    }
}

/// Quits: an action in flight finishes first (`ACTION_WAIT`), then `stop`, up to five seconds,
/// then the sidecar is ended and the program exits.
pub fn quit(app: &AppHandle) {
    let core = app.state::<Core>();
    if core.quitting.swap(true, SeqCst) {
        return;
    }
    let handle = app.clone();
    tauri::async_runtime::spawn(async move {
        if let Err(action) = await_actions(&handle).await {
            say(&handle, "warn", &format!("The hub stops with {action} still running after {} seconds; a push is recovered at the next start", ACTION_WAIT.as_secs()));
        }
        let stopped = tokio::time::timeout(STOP_WAIT, stop_hub(&handle)).await;
        let core = handle.state::<Core>();
        if !matches!(stopped, Ok(Ok(()))) {
            say(&handle, "warn", "The core did not stop the hub in time; it is ended, and the next start takes over its lock");
        }
        core.exiting.store(true, SeqCst);
        if let Some(child) = core.child.lock().unwrap().take() {
            let _ = child.kill();
        }
        if !keychain_settled().await {
            if let Some(logs) = core.logs.lock().unwrap().as_mut() {
                logs.write("warn", KEYCHAIN_LEFT);
            }
        }
        handle.exit(0);
    });
}

/// Ends the core for an update's install (update.rs): `stop`, as quitting sends, up to five
/// seconds, then its process, and up to five seconds more for the process to be gone, so the
/// installer replaces no file a running process holds (Windows refuses to).
pub async fn end_for_update(app: &AppHandle) {
    let core = app.state::<Core>();
    core.updating.store(true, SeqCst);
    if !matches!(tokio::time::timeout(STOP_WAIT, stop_hub(app)).await, Ok(Ok(()))) {
        say(app, "warn", "The core did not stop the hub in time; it is ended, and the next start takes over its lock");
    }
    let child = core.child.lock().unwrap().take();
    if let Some(child) = child {
        let _ = child.kill();
    }
    let deadline = tokio::time::Instant::now() + STOP_WAIT;
    while !core.core_exited.load(SeqCst) && tokio::time::Instant::now() < deadline {
        tokio::time::sleep(Duration::from_millis(25)).await;
    }
    // The installer ends the program next.
    if !keychain_settled().await {
        say(app, "warn", KEYCHAIN_LEFT);
    }
}

/// The core and its hub started again after an update that did not install.
pub fn relaunch(app: &AppHandle) {
    if let Err(err) = launch(app) {
        say(app, "error", &format!("The core could not be started again: {err}"));
        set_state(app, |s| { s.core = "failed"; s.error = Some(err); });
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_credential_request_carries_the_kept_token_or_none() {
        let binding = Binding { remote: "https://api.example.edu".into(), issuer: "https://login.example.edu/realms/a".into(), client_id: "armature-desktop".into() };
        let kept = credential_request(&binding, Some("refresh-1".into()));
        assert_eq!(kept, json!({ "type": "credential", "remote": "https://api.example.edu", "issuer": "https://login.example.edu/realms/a", "clientId": "armature-desktop", "refreshToken": "refresh-1" }));
        // None kept, or the keychain unreadable: the request still goes, without the field, so the core starts its tools (0.2.1's rehearsal).
        let none = credential_request(&binding, None);
        assert_eq!(none, json!({ "type": "credential", "remote": "https://api.example.edu", "issuer": "https://login.example.edu/realms/a", "clientId": "armature-desktop" }));
    }

    #[test]
    fn a_credential_is_bound_to_the_remote_its_issuer_and_the_client() {
        let running = json!({ "started": true, "remote": "https://api.example.edu", "resolver": "oidc", "issuer": "https://login.example.edu/realms/a", "clientId": "armature-desktop" });
        let binding = binding_of(&running).unwrap();
        assert_eq!(binding, Binding { remote: "https://api.example.edu".into(), issuer: "https://login.example.edu/realms/a".into(), client_id: "armature-desktop".into() });
        assert_eq!(binding.account(), "refresh:https://api.example.edu|https://login.example.edu/realms/a|armature-desktop");
        // A hub that started sends its settings too, which the login entry follows at every start (login.rs);
        // the binding is still the reply's own, and the setting is there to read.
        let with_settings = json!({ "started": true, "remote": "https://api.example.edu", "resolver": "oidc", "issuer": "https://login.example.edu/realms/a", "clientId": "armature-desktop", "settings": { "remote": "https://api.example.edu", "identity": { "resolver": "oidc", "issuer": "https://login.example.edu/realms/a", "clientId": "armature-desktop" }, "startAtLogin": true } });
        assert_eq!(binding_of(&with_settings), Some(binding.clone()));
        assert_eq!(crate::login::wanted(&with_settings["settings"]), Some(true));
        // The settings inside a reply name the same binding: connect's reply, and start's before the hub runs.
        let connected = json!({ "settings": { "remote": "https://api.example.edu", "identity": { "resolver": "oidc", "issuer": "https://login.example.edu/realms/a", "clientId": "armature-desktop" } } });
        assert_eq!(binding_of(&connected), Some(binding.clone()));
        // A provider changed in the settings file or in the remote's profile is another binding, so another entry.
        let moved = json!({ "started": true, "remote": "https://api.example.edu", "resolver": "oidc", "issuer": "https://login.example.net/realms/a", "clientId": "armature-desktop" });
        assert_ne!(binding_of(&moved).unwrap().account(), binding.account());
        // A remote under header keeps no credential; neither does a reply that names half of one.
        assert_eq!(binding_of(&json!({ "started": true, "remote": "http://hub.test:3100", "resolver": "header", "user": "a@example.edu" })), None);
        assert_eq!(binding_of(&json!({ "settings": { "remote": "http://hub.test:3100", "identity": { "resolver": "header" } } })), None);
        assert_eq!(binding_of(&json!({ "started": true, "remote": "https://api.example.edu", "resolver": "oidc", "issuer": "https://login.example.edu" })), None);
        assert_eq!(binding_of(&json!({ "started": false, "needs": "connect", "settings": {} })), None);
    }

    fn environment(pairs: &[(&str, &str)]) -> Vec<(OsString, OsString)> {
        pairs.iter().map(|(name, value)| (OsString::from(name), OsString::from(value))).collect()
    }

    fn names(kept: &[(OsString, OsString)]) -> Vec<String> {
        kept.iter().map(|(name, _)| name.to_string_lossy().into_owned()).collect()
    }

    #[test]
    fn passes_the_folders_the_core_reads_and_no_node_setting_but_the_extra_authorities() {
        let kept = kept_environment(environment(&[
            ("HOME", "/Users/a"),
            ("PATH", "/usr/bin"),
            ("NODE_OPTIONS", "--inspect"),
            ("NODE_TLS_REJECT_UNAUTHORIZED", "0"),
            ("NODE_EXTRA_CA_CERTS", "/etc/institution.pem"),
            ("OneDrive", "C:\\Users\\a\\OneDrive"),
            ("ARMATURE_LOCAL_TOKEN", "never"),
            ("TMPDIR", "/tmp"),
        ]));
        assert_eq!(names(&kept), ["HOME", "NODE_EXTRA_CA_CERTS", "OneDrive", "TMPDIR"]);
    }

    #[test]
    fn takes_the_code_of_a_logoff_or_shutdown_on_windows_as_the_systems_end_and_no_other() {
        assert!(ended_by_the_system(Some(1_073_807_364), true));
        assert!(!ended_by_the_system(Some(1_073_807_364), false));
        for code in [Some(0), Some(1), Some(-1), None] {
            assert!(!ended_by_the_system(code, true), "{code:?}");
        }
    }

    #[test]
    fn matches_windows_names_without_regard_to_case() {
        let kept = kept_environment(environment(&[("SYSTEMROOT", "C:\\Windows"), ("userprofile", "C:\\Users\\a"), ("Path", "C:\\Windows")]));
        assert_eq!(names(&kept), ["SYSTEMROOT", "userprofile"]);
    }

    #[test]
    fn the_long_actions_are_known_by_name_and_described_for_a_sentence() {
        for action in ACTIONS {
            assert!(is_action(action), "{action}");
            assert_ne!(describe(action), "the action", "{action}");
        }
        // Reads and waits are no actions: the hub may stop under them, and a wait on the instance's feed would otherwise hold a quit.
        for request in ["settings", "workspaces", "status", "commits", "signOut", "stop", "resetPairing", "elsewhere", "mergeRequest", "awaitRemoteChange", "clone", "deliver"] {
            assert!(!is_action(request), "{request}");
        }
        assert_eq!(describe("bringIn"), "the update");
        assert_eq!(describe("mergeMergeRequest"), "the merge");
    }

    #[test]
    fn the_sidecar_runs_node_with_the_system_s_certificate_authorities_then_the_core_with_the_version() {
        let args = sidecar_arguments("C:\\Program Files\\Armature\\resources\\core\\desktop.mjs", "0.3.0");
        assert_eq!(
            args,
            ["--use-system-ca", "C:\\Program Files\\Armature\\resources\\core\\desktop.mjs", "--version", "0.3.0"].map(String::from)
        );
    }

    #[test]
    fn the_state_names_the_actions_only_while_there_are_any() {
        let empty = serde_json::to_value(ShellState::default()).unwrap();
        assert!(empty.get("actions").is_none());
        assert!(empty.get("loginEntry").is_none());
        let busy = serde_json::to_value(ShellState { actions: vec!["push".to_string()], ..ShellState::default() }).unwrap();
        assert_eq!(busy["actions"], serde_json::json!(["push"]));
    }
}
