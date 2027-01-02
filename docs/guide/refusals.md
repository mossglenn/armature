# When something is refused

Part of the [Armature user guide](index.md). Every refusal in Armature Desktop shows its words first, then a code, and who refused: your instance, by its name, or this computer. This page lists the codes by what you were doing. Find a code quickly with your browser's search.

When a code is not here, its message says what happened. If it goes on, send the files from **Diagnostics** to whoever runs your instance ([Running the app](running-the-app.md#diagnostics)).

## Connecting and signing in

| Code | What it means | What to do |
|---|---|---|
| `remote_unreachable` | Your instance cannot be reached | Look at your connection. Offline, your tools go on working ([Working offline](workspaces.md#working-offline)). Behind an institution's TLS inspection, the app trusts the certificate authorities your system trusts, as your browser does. If your browser reaches the instance and the app does not, ask whoever runs your instance for the authority's certificate, and set `NODE_EXTRA_CA_CERTS` to its file |
| `insecure_remote` | An instance that signs people in was given as `http://` | Use its `https://` address |
| `not_a_remote` | The address is a desktop hub's, such as `127.0.0.1:3101`, not an instance's | Use your instance's address |
| `profile_changed` | The instance's details changed since you looked them up | Choose **Look up** again, and read what it shows before connecting |
| `unsupported_version` | Your instance is too old for this version of the app | Ask whoever runs your instance to bring it up to date, or get the version of the app the instance details name |
| `not_registered` | You signed in, but the instance does not know you | Ask an administrator of your instance to register you. Your sign-in is kept: once you are registered, choose **Try again** on the sign-in page |
| `registration_ended` | An administrator ended your registration, so the instance refuses you everything, reading included. If the message names an agent, it is that tool's registration that ended, and yours stands | Ask an administrator to restore it. Your work here stays, and each workspace still shows what is waiting to be pushed. Once you are restored, choose **Try again** on the sign-in page, and push as before | <!-- vocabulary-allow: restore -->
| `sign_in_refused`, `sign_in_timeout` | The sign-in did not complete in the browser | Sign in again |
| `signed_out` | The instance no longer accepts your sign-in | Sign in again |
| `issuer_unreachable` | Your sign-in provider did not answer, or said it is busy | Try again shortly. You stay signed in |
| `insecure_issuer` | The instance names a sign-in provider that is not reached over `https` | Tell whoever runs your instance; the app will not sign in there |
| `workspaces_exist` | You asked to connect elsewhere while workspaces exist | Merge or remove them first |
| `not_connected` | The app is not connected to an instance | Connect first ([Connecting and signing in](connect.md)) |

## Creating and moving workspaces

| Code | What it means | What to do |
|---|---|---|
| `workspace_exists` | This computer already holds a workspace by that name, or it is on the instance and linked to no computer | Choose another name, or link the existing one under **Your unlinked workspaces** |
| `parent_is_workspace` | A new workspace was asked from a workspace | Create it from a branch, `main` for one |
| `held_elsewhere` | The workspace is linked to another computer, and the instance takes its commits only from there | Work on it there. Or unlink it from that computer, there or from **Workspaces** here, and link it to this one. Commits here that were not pushed can then no longer be pushed: **Discard and remove**, then link it again |
| `not_linked` | The workspace was unlinked, here or from another computer, and is linked to none | **Remove from this computer** (or discard, with commits that were not pushed), then **Link to this computer** on **Workspaces** |
| `other_remote` | The workspace was created from another instance than the one the app is connected to now. This can happen after the workspaces folder was changed and changed back | Connect to the instance the message names to push or merge it; or remove it from this computer, which touches nothing on either instance |

## Pushing and updating

| Code | What it means | What to do |
|---|---|---|
| `unpushed_commits` | There are commits to push | Push first. If the message says an earlier update from `main` was not finished and names records changed on both sides, pushing will not clear it, and the app has no way on from there yet: the work stays in the workspace's folder |
| `precondition_failed` | The workspace's branch changed on the instance since your last push. The message lists the records that changed | If it is `main` that has updates, update from `main`. Otherwise the branch was changed elsewhere, which the instance refuses once the workspace is linked to this computer |
| `branch_moved` | Someone wrote to the same branch at the same moment | Try again |
| `push_in_progress` | A push of this workspace is already running | Wait for it to finish |
| `discard_mismatch` | The number of commits to push changed after the app showed it to you, usually because a tool committed meanwhile | Read the new number and confirm again, or push |

## Merge requests and merging

| Code | What it means | What to do |
|---|---|---|
| `bring_in_first` | `main` has work your workspace has not taken in | Choose **Update from main**, then merge |
| `merge_conflict` | The merge meets conflicts: `main` and the workspace changed the same thing | Update from `main`, resolve the conflicts in your tool, and push ([When an update would conflict](workspaces.md#when-an-update-would-conflict)) |
| `request_open` | The workspace already has an open merge request into that branch | Its page shows it: merge it, close it, or leave it for whoever may merge |
| `nothing_to_merge` | The branch already has everything pushed from this workspace | Push more work, or close the request |
| `branch_gone` | A branch the request names no longer exists | Close the request |
| `forbidden` | You may not do this on that branch; the message says why, and who can | Ask one of them, or ask for a role on the branch |

## Checks

| Code | What it means | What to do |
|---|---|---|
| `checks_pending` | A check has not reported yet: a required check of your instance before a merge, or a personal check before a push | Wait for the check, then try again; or override it with a reason ([Checks](checks.md)) |
| `checks_failed` | A check failed | Read what it found, at the address it gives, and correct the work; or override it with a reason |
| `personal_checks_invalid` | The app cannot read your `checks.json` | Open **Settings**, which lists the problems, and save your checks again; or correct or remove the file | <!-- vocabulary-allow: save -->

## Tools

| Code | What it means | What to do |
|---|---|---|
| `not_confirmed` | You did not confirm a tool's command, so it was not added | Add it again, and choose **Add and run** |
| `tool_exists` | Two tools have the same name | Give each its own name |

## This computer and the app

| Code | What it means | What to do |
|---|---|---|
| `folder_in_use` | The folder named for the workspaces holds other files | Choose an empty folder, or the folder your workspaces are already in |
| `port_in_use` | Something else on this computer holds the hub's port | The app opens on **Settings**: choose another **Port**, save, and choose **Start the hub** | <!-- vocabulary-allow: save -->
| `folder_locked` | Another copy of the app, or another hub, holds the workspaces folder | Quit the other one |
| `not_started` | The hub is not running | Resume it from the sidebar, then try again |
| `not_opened` | The app is still starting | Try again in a moment |
| `shell_error` | The app could not reach its own hub | Look at **Diagnostics**, and restart the app if it goes on |
| `remote_error` | Your instance gave an answer the app cannot use, such as a redirect | Tell whoever runs your instance, with the message |
