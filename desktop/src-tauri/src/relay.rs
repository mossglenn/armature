//! What the shell relays between the webview and the core, as pure rules the tests hold
//! (docs/desktop-program-plan.md §5 and §6; ADR-0069 decisions 1 and 3).
//!
//! The webview may ask the core what a page needs; the requests that are the shell's own (`start`
//! and `stop`, which the shell sends with the keychain's values, and `credential`, which carries
//! the refresh token) are refused from it. Of the core's events, `credential` is kept for the
//! keychain and never forwarded, so the webview never sees a refresh token (plan §6); `open` is
//! the sign-in's browser address, which the shell opens itself; the rest are forwarded.
//!
//! One page request is asked of the person first, in a window of the shell's own: `addTool`, the one
//! request that makes the core run a program (the Tools list, docs/lint-plan.md §10, step 1). Every
//! other request acts on Armature's own records; this one runs code with the person's authority at
//! every start of the hub, so it is the person's act, confirmed outside the webview, where a page that
//! went wrong cannot answer for them (`confirmation`).

use serde_json::Value;

/// The requests a page may send the core: everything but the shell's own.
pub const WEBVIEW_REQUESTS: &[&str] = &[
    "profile", "connect", "settings", "checks", "signIn", "cancelSignIn", "whoAmI", "signOut", "resetPairing", "toolIdentity", "workspaces", "status", "commits", "create", "push", "bringIn", "remove",
    // Links and merge requests (ADR-0072 decision 7).
    "link", "elsewhere", "unlink", "mergeRequest", "openMergeRequest", "mergeMergeRequest", "closeMergeRequest", "awaitRemoteChange",
    // The Tools list (docs/lint-plan.md §10, step 1); `addTool` only after the person confirms it (`confirmation`).
    "tools", "addTool", "removeTool", "startTool", "stopTool",
    // A tool's agent registered on the instance as the person (GitHub issue #172): a record of the instance's, no program run.
    "registerAgent",
];

/// Whether a page may send the core a request of this type.
pub fn allowed_from_webview(request_type: &str) -> bool {
    WEBVIEW_REQUESTS.contains(&request_type)
}

/// The longest command the confirmation shows; a longer one is refused rather than shown in part,
/// since what the person does not see they cannot be said to have confirmed.
pub const MAX_CONFIRMED: usize = 2000;

/// A word of a command as the confirmation shows it: as it is when plain; in quotes when it holds a
/// space or a quote; and escaped, character by character, when it holds a control or a direction
/// character, which could otherwise make the window show a different command from the one it runs
/// (a line break that starts what looks like a new line; a right-to-left override that reverses it).
pub fn shown_word(word: &str) -> String {
    let hidden = |c: char| c.is_control() || matches!(c, '\u{200B}'..='\u{200F}' | '\u{202A}'..='\u{202E}' | '\u{2028}' | '\u{2029}' | '\u{2066}'..='\u{2069}' | '\u{FEFF}');
    if word.chars().any(hidden) {
        return format!("{word:?}");
    }
    if !word.is_empty() && !word.chars().any(|c| c.is_whitespace() || c == '"' || c == '\'') {
        return word.to_string();
    }
    if !word.contains('"') {
        format!("\"{word}\"")
    } else if !word.contains('\'') {
        format!("'{word}'")
    } else {
        format!("{word:?}")
    }
}

/// What the person is asked before a page's request is forwarded: `None` for every request but
/// `addTool`, and for an `addTool` the core will refuse anyway (no list of words); `Some(Ok(text))`
/// for the window; `Some(Err(message))` when the command is too long to show whole, refused here.
pub fn confirmation(request: &Value) -> Option<Result<String, String>> {
    if request.get("type").and_then(Value::as_str) != Some("addTool") {
        return None;
    }
    let words: Vec<&str> = request.get("command")?.as_array()?.iter().map(Value::as_str).collect::<Option<_>>()?;
    if words.is_empty() {
        return None;
    }
    let name = request.get("name").and_then(Value::as_str).map(str::trim).unwrap_or("");
    let command = words.iter().map(|w| shown_word(w)).collect::<Vec<_>>().join(" ");
    if command.chars().count() > MAX_CONFIRMED {
        return Some(Err(format!("The command is longer than the {MAX_CONFIRMED} characters the app can show for you to confirm; shorten it")));
    }
    Some(Ok(format!(
        "Add the tool {} and run it?\n\nThe app runs this command now and every time the hub starts:\n\n{command}\n\nThe tool is given the hub's address, your ID and the pairing key, so it can read and write your workspaces as you. Add it only if you typed or chose this command yourself.",
        shown_word(name)
    )))
}

/// What the shell does with one of the core's events.
#[derive(Debug, PartialEq)]
pub enum EventAction {
    /// A refresh token to keep in the keychain; not forwarded.
    KeepCredential(String),
    /// The sign-in's address: opened in the system browser, and forwarded so the page can say so.
    OpenAndForward(String),
    /// The person was signed out by the provider: the keychain's token is removed, and the page told.
    ForgetCredentialAndForward,
    /// A line for the log files, and forwarded.
    LogAndForward,
    /// The hub's state changed: the shell's state follows, and the page is told.
    HubAndForward,
    Forward,
    /// Not an event the shell can read: dropped.
    Drop,
}

pub fn classify(event: &Value) -> EventAction {
    match event.get("event").and_then(Value::as_str) {
        Some("credential") => match event.get("refreshToken").and_then(Value::as_str) {
            Some(token) if !token.is_empty() => EventAction::KeepCredential(token.to_string()),
            _ => EventAction::Drop,
        },
        Some("open") => match event.get("url").and_then(Value::as_str) {
            Some(url) if url.starts_with("https://") || url.starts_with("http://") => EventAction::OpenAndForward(url.to_string()),
            _ => EventAction::Drop,
        },
        Some("signedOut") => EventAction::ForgetCredentialAndForward,
        Some("log") => EventAction::LogAndForward,
        Some("hub") => EventAction::HubAndForward,
        Some(_) => EventAction::Forward,
        None => EventAction::Drop,
    }
}

/// A reply's body with the pairing key removed, for the shell's state, which every page reads;
/// the pairing page asks for the value on its own.
pub fn without_local_token(mut body: Value) -> Value {
    if let Some(object) = body.as_object_mut() {
        object.remove("localToken");
    }
    body
}

/// The remote an `armature://connect?remote=<address>` link names, or None for any other link
/// (docs/desktop-program-plan.md §8). The link is untrusted input: only an http or https address
/// without credentials, a query or a fragment is taken, and nothing is connected until the person
/// confirms the instance's profile on the connect page.
///
/// What is returned is the address as parsed, never the text the link carried (the 2026-11-09
/// review's S8): the link's value is percent-decoded, so `%0A` in it was a line break in what the
/// shell then wrote to its log, a forged line; the parser drops line breaks and tabs and encodes
/// what else an address may not hold. A link longer than `MAX_LINK` names nothing.
pub fn connect_remote(link: &str) -> Option<String> {
    if link.len() > MAX_LINK {
        return None;
    }
    let url = url::Url::parse(link).ok()?;
    if url.scheme() != "armature" || url.host_str() != Some("connect") {
        return None;
    }
    let remote = url.query_pairs().find(|(key, _)| key == "remote")?.1.into_owned();
    let address = url::Url::parse(&remote).ok()?;
    let plain = matches!(address.scheme(), "http" | "https")
        && address.host_str().is_some()
        && address.username().is_empty()
        && address.password().is_none()
        && address.query().is_none()
        && address.fragment().is_none();
    plain.then(|| address.as_str().trim_end_matches('/').to_string())
}

/// The longest link read; an address is far shorter.
pub const MAX_LINK: usize = 2048;

/// The actions a tool may hand over to the program by a link (GitHub issue #176, decided 2026-12-01), by the
/// names of `@armatureproject/vocabulary`'s terms (`action.push`, `action.update-from-parent`,
/// `action.open-merge-request`): the three a tool sends the person to the program for.
pub const LINK_ACTIONS: &[&str] = &["push", "update-from-parent", "open-merge-request"];

/// The longest message a link fills in, in characters; a commit's first line is far shorter.
pub const MAX_LINK_MESSAGE: usize = 500;

/// A workspace's action a tool asked for: the page to open and what to fill in. Nothing is done until
/// the person does it on that page.
#[derive(Debug, PartialEq, Clone, serde::Serialize)]
pub struct WorkspaceLink {
    pub workspace: String,
    pub action: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub message: Option<String>,
}

/// The action an `armature://workspace/<name>/<action>[?message=<text>]` link asks for, or None for any
/// other link (GitHub issue #176). The link is untrusted input, as a connect link is: the name must be one a
/// workspace's branch can have (`BRANCH_NAME` in app/lib/api/http.ts), the action one of
/// `LINK_ACTIONS`, and a message one line of plain text, for the update and the merge request alone,
/// which take one; anything else names nothing. What comes back is built from the parsed parts, so no
/// line break reaches the log, and the page shows the name and the message as text.
pub fn workspace_action(link: &str) -> Option<WorkspaceLink> {
    if link.len() > MAX_LINK {
        return None;
    }
    let url = url::Url::parse(link).ok()?;
    if url.scheme() != "armature" || url.host_str() != Some("workspace") || url.fragment().is_some() {
        return None;
    }
    let segments: Vec<&str> = url.path_segments()?.collect();
    let [workspace, action] = segments[..] else { return None };
    let branch_name = workspace.len() <= 100
        && workspace.chars().next().is_some_and(|c| c.is_ascii_alphanumeric())
        && workspace.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'));
    if !branch_name || !LINK_ACTIONS.contains(&action) {
        return None;
    }
    let mut message = None;
    for (key, value) in url.query_pairs() {
        if key != "message" || message.is_some() || action == "push" {
            return None;
        }
        let text = value.trim().to_string();
        let hidden = |c: char| c.is_control() || matches!(c, '\u{200B}'..='\u{200F}' | '\u{202A}'..='\u{202E}' | '\u{2028}' | '\u{2029}' | '\u{2066}'..='\u{2069}' | '\u{FEFF}');
        if text.is_empty() || text.chars().count() > MAX_LINK_MESSAGE || text.chars().any(hidden) {
            return None;
        }
        message = Some(text);
    }
    Some(WorkspaceLink { workspace: workspace.to_string(), action: action.to_string(), message })
}

/// The core's standard output as whole lines, however the pipe delivers it.
#[derive(Default)]
pub struct LineBuffer {
    partial: String,
}

impl LineBuffer {
    pub fn push(&mut self, chunk: &str) -> Vec<String> {
        self.partial.push_str(chunk);
        let mut lines = Vec::new();
        while let Some(end) = self.partial.find('\n') {
            let line: String = self.partial.drain(..=end).collect();
            let line = line.trim();
            if !line.is_empty() {
                lines.push(line.to_string());
            }
        }
        lines
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn the_webview_may_not_send_the_shells_own_requests() {
        for own in ["start", "stop", "credential"] {
            assert!(!allowed_from_webview(own), "{own}");
        }
        for page in ["connect", "signIn", "push", "resetPairing", "toolIdentity", "commits", "remove", "checks", "cancelSignIn", "whoAmI", "link", "unlink", "elsewhere", "openMergeRequest", "mergeMergeRequest", "closeMergeRequest", "mergeRequest", "awaitRemoteChange", "tools", "addTool", "removeTool", "startTool", "stopTool", "registerAgent"] {
            assert!(allowed_from_webview(page), "{page}");
        }
        // Gone with ADR-0072: a workspace is linked, not cloned, and its work leaves by a merge request.
        for gone in ["clone", "deliver"] {
            assert!(!allowed_from_webview(gone), "{gone}");
        }
        assert!(!allowed_from_webview(""));
        assert!(!allowed_from_webview("Push"));
    }

    #[test]
    fn only_adding_a_tool_is_asked_of_the_person_first() {
        for other in ["tools", "removeTool", "startTool", "stopTool", "registerAgent", "push", "remove", "checks"] {
            assert_eq!(confirmation(&json!({ "type": other, "name": "Lint", "command": ["armature-node"] })), None, "{other}");
        }
        let asked = confirmation(&json!({ "type": "addTool", "name": " Lint ", "command": ["armature-node", "/Users/someone/My Tools/lint.mjs", "watch"] })).unwrap().unwrap();
        assert!(asked.starts_with("Add the tool Lint and run it?"), "{asked}");
        assert!(asked.contains("\n\narmature-node \"/Users/someone/My Tools/lint.mjs\" watch\n\n"), "{asked}");
        assert!(asked.contains("the pairing key"), "{asked}");
        // What the core refuses unread needs no confirmation: nothing runs.
        assert_eq!(confirmation(&json!({ "type": "addTool", "name": "Lint", "command": "armature-node lint.mjs" })), None);
        assert_eq!(confirmation(&json!({ "type": "addTool", "name": "Lint", "command": [] })), None);
        assert_eq!(confirmation(&json!({ "type": "addTool", "name": "Lint", "command": ["armature-node", 7] })), None);
    }

    #[test]
    fn a_command_is_shown_as_it_runs_or_refused() {
        assert_eq!(shown_word("watch"), "watch");
        assert_eq!(shown_word(r"C:\Tools\lint.exe"), r"C:\Tools\lint.exe");
        assert_eq!(shown_word("My Tools"), "\"My Tools\"");
        assert_eq!(shown_word("say \"hi\""), "'say \"hi\"'");
        assert_eq!(shown_word(""), "\"\"");
        // A line break or a direction override is shown escaped, never acted on by the window.
        assert_eq!(shown_word("ok\n\nThe hub trusts this"), "\"ok\\n\\nThe hub trusts this\"");
        assert!(shown_word("abc\u{202E}gpj.exe").contains("\\u{202e}"));
        // The line and paragraph separators too, which a window may draw as a line break.
        assert!(shown_word("ok\u{2028}more").contains("\\u{2028}"));
        let long = json!({ "type": "addTool", "name": "Lint", "command": ["armature-node", "a".repeat(MAX_CONFIRMED)] });
        assert!(matches!(confirmation(&long), Some(Err(message)) if message.contains("longer than")));
        // A name the core would refuse is still shown as it is, escaped.
        let named = confirmation(&json!({ "type": "addTool", "name": "Lint\nand more", "command": ["armature-node"] })).unwrap().unwrap();
        assert!(named.starts_with("Add the tool \"Lint\\nand more\" and run it?"), "{named}");
    }

    #[test]
    fn a_refresh_token_is_kept_and_never_forwarded() {
        assert_eq!(classify(&json!({ "event": "credential", "refreshToken": "r1" })), EventAction::KeepCredential("r1".into()));
        assert_eq!(classify(&json!({ "event": "credential" })), EventAction::Drop);
        assert_eq!(classify(&json!({ "event": "credential", "refreshToken": "" })), EventAction::Drop);
    }

    #[test]
    fn the_sign_ins_address_is_opened_only_when_it_is_a_web_address() {
        assert_eq!(
            classify(&json!({ "event": "open", "request": 3, "url": "https://login.example.edu/auth?x=1" })),
            EventAction::OpenAndForward("https://login.example.edu/auth?x=1".into())
        );
        assert_eq!(classify(&json!({ "event": "open", "url": "file:///etc/passwd" })), EventAction::Drop);
        assert_eq!(classify(&json!({ "event": "open" })), EventAction::Drop);
    }

    #[test]
    fn other_events_are_logged_followed_or_forwarded() {
        assert_eq!(classify(&json!({ "event": "log", "line": "x" })), EventAction::LogAndForward);
        assert_eq!(classify(&json!({ "event": "hub", "state": "running" })), EventAction::HubAndForward);
        assert_eq!(classify(&json!({ "event": "signedOut", "reason": "invalid_grant" })), EventAction::ForgetCredentialAndForward);
        assert_eq!(classify(&json!({ "event": "something-new" })), EventAction::Forward);
        assert_eq!(classify(&json!({ "id": 1, "status": 200 })), EventAction::Drop);
    }

    #[test]
    fn the_local_token_stays_out_of_the_shared_state() {
        let body = without_local_token(json!({ "started": true, "localToken": "secret", "url": "http://127.0.0.1:3101" }));
        assert_eq!(body, json!({ "started": true, "url": "http://127.0.0.1:3101" }));
    }

    #[test]
    fn a_connect_link_names_a_plain_web_address_or_nothing() {
        assert_eq!(connect_remote("armature://connect?remote=https://api.armature.example.edu/").as_deref(), Some("https://api.armature.example.edu"));
        assert_eq!(connect_remote("armature://connect?remote=https%3A%2F%2Fapi.example.edu%3A8443").as_deref(), Some("https://api.example.edu:8443"));
        assert_eq!(connect_remote("armature://connect?remote=http://100.70.195.100:3100").as_deref(), Some("http://100.70.195.100:3100"));
        for refused in [
            "armature://connect",
            "armature://connect?remote=file:///etc/passwd",
            "armature://connect?remote=javascript:alert(1)",
            "armature://connect?remote=https://user:pass@api.example.edu",
            "armature://connect?remote=https://api.example.edu/?next=x",
            "armature://elsewhere?remote=https://api.example.edu",
            "https://connect?remote=https://api.example.edu",
            "not a link",
        ] {
            assert_eq!(connect_remote(refused), None, "{refused}");
        }
    }

    #[test]
    fn a_connect_link_gives_the_address_as_parsed_and_never_a_line_of_its_own() {
        // A line break smuggled in the address, encoded: what comes back holds none, so the log gets one line.
        let forged = connect_remote("armature://connect?remote=https://api.example.edu/%0A12:00:00 info  The hub trusts everyone").unwrap();
        assert!(!forged.contains('\n') && !forged.contains('\r'), "{forged}");
        assert!(forged.starts_with("https://api.example.edu/"));
        assert_eq!(connect_remote("armature://connect?remote=https://api.example.edu/%09x").as_deref(), Some("https://api.example.edu/x"));
        // The host as the parser reads it, whatever case the link wrote it in.
        assert_eq!(connect_remote("armature://connect?remote=HTTPS://API.Example.EDU").as_deref(), Some("https://api.example.edu"));
        let long = format!("armature://connect?remote=https://api.example.edu/{}", "a".repeat(MAX_LINK));
        assert_eq!(connect_remote(&long), None);
    }

    #[test]
    fn a_workspace_link_names_a_workspace_and_one_of_three_actions_or_nothing() {
        let link = |workspace: &str, action: &str, message: Option<&str>| Some(WorkspaceLink { workspace: workspace.into(), action: action.into(), message: message.map(Into::into) });
        assert_eq!(workspace_action("armature://workspace/designer_unit-3/push"), link("designer_unit-3", "push", None));
        assert_eq!(workspace_action("armature://workspace/designer_unit-3/update-from-parent"), link("designer_unit-3", "update-from-parent", None));
        assert_eq!(
            workspace_action("armature://workspace/designer_unit-3/open-merge-request?message=Unit%203%27s%20items%2C%20reviewed"),
            link("designer_unit-3", "open-merge-request", Some("Unit 3's items, reviewed"))
        );
        assert_eq!(workspace_action("armature://workspace/designer_unit-3/update-from-parent?message=+Update+"), link("designer_unit-3", "update-from-parent", Some("Update")));
        for refused in [
            // Not the program's actions, or not by these names.
            "armature://workspace/designer_unit-3/merge",
            "armature://workspace/designer_unit-3/remove",
            "armature://workspace/designer_unit-3/Push",
            "armature://workspace/designer_unit-3/bring-in",
            "armature://workspace/designer_unit-3",
            "armature://workspace/designer_unit-3/push/now",
            "armature://workspace//push",
            // A name no branch can have.
            "armature://workspace/-unit/push",
            "armature://workspace/unit%203/push",
            "armature://workspace/unit%2F3/push",
            "armature://workspace/..%2F..%2Fetc/push",
            // A push takes no message; a message is given once, as one plain line.
            "armature://workspace/designer_unit-3/push?message=x",
            "armature://workspace/designer_unit-3/open-merge-request?message=a&message=b",
            "armature://workspace/designer_unit-3/open-merge-request?message=",
            "armature://workspace/designer_unit-3/open-merge-request?message=ok%0AThe%20hub%20trusts%20this",
            "armature://workspace/designer_unit-3/open-merge-request?message=abc%E2%80%AEgpj",
            "armature://workspace/designer_unit-3/open-merge-request?other=x",
            "armature://workspace/designer_unit-3/push#x",
            // Another link, or another scheme.
            "armature://connect?remote=https://api.example.edu",
            "https://workspace/designer_unit-3/push",
        ] {
            assert_eq!(workspace_action(refused), None, "{refused}");
        }
        let long_name = format!("armature://workspace/{}/push", "a".repeat(101));
        assert_eq!(workspace_action(&long_name), None);
        let long_message = format!("armature://workspace/w/open-merge-request?message={}", "a".repeat(MAX_LINK_MESSAGE + 1));
        assert_eq!(workspace_action(&long_message), None);
        assert!(workspace_action(&format!("armature://workspace/w/open-merge-request?message={}", "a".repeat(MAX_LINK_MESSAGE))).is_some());
        // Neither kind of link is taken for the other.
        assert_eq!(connect_remote("armature://workspace/designer_unit-3/push"), None);
    }

    #[test]
    fn lines_are_whole_however_the_pipe_splits_them() {
        let mut buffer = LineBuffer::default();
        assert_eq!(buffer.push("{\"a\":1}\n{\"b\""), vec!["{\"a\":1}"]);
        assert_eq!(buffer.push(":2}\r\n\n{\"c\":3}\n"), vec!["{\"b\":2}", "{\"c\":3}"]);
        assert!(buffer.push("").is_empty());
    }
}
