# Older versions of Armature Desktop

Part of the [Armature user guide](index.md). The rest of the guide describes Armature Desktop 0.3.0. If you run an older version, this page says what it shows or does differently. Updating is the better answer: the app offers each new version itself ([Running the app](running-the-app.md#new-versions)).

<!-- This page quotes the labels older versions showed, the words the vocabulary now avoids among them, so scripts/check_vocabulary.js leaves it out. -->

## Which versions work together

An instance and the app work together when the second number of their versions matches until 1.0.0: every Armature Desktop 0.3.x works with every Armature 0.3.x. The instance details on **Connect** say **Compatible** or **Not compatible** ([Connecting and signing in](connect.md#connect-to-your-instance)).

## The installed app was named Armature until 0.3.0

Up to 0.2.2 the installed app was named **Armature**; its window and tray said Armature Desktop from 0.1.5, and Armature before. Your settings, workspaces, sign-in and pairing key carried over to Armature Desktop 0.3.0 unchanged. Updating from 0.2.2 or earlier differs by system, as [Installing Armature Desktop](../install-desktop.md#updating-from-022-or-earlier) describes: on macOS the app keeps the name `Armature.app`; on Windows the old app is removed by hand and the new installer run once for its shortcuts; on Linux the new `.deb` replaces the package `armature`.

## Names that changed in 0.1.5

| Since 0.1.5 | In 0.1.4 and earlier |
|---|---|
| Update from main | Bring in main |
| Merge into main; Preview merge | Deliver; Ask what a delivery would find |
| Create workspace | Make the workspace |
| 3 to push; Changed elsewhere; Offline | 3 unpushed; The remote moved; Remote unreachable |
| your instance, or its own name | the remote |
| this computer | this machine |
| Look up | Read |
| pairing key; New pairing key | pairing value; Reset the pairing |
| your ID | your identifier |
| Personal checks; On | Checks of your own; In force |
| override, overridden | set aside |
| Diagnostics | Log |
| Look for a new version; Try again | Check for updates; Check again |

## Workspaces linked to one computer, since 0.2.0

Since 0.2.0 each workspace is linked to one computer, and its work is sent by a merge request. An instance must be at API revision 2026-11-20 or later for this, and a 0.1.5 app cannot merge into `main` on such an instance, so an instance and its apps are updated together.

| Since 0.2.0 | In 0.1.5 and earlier |
|---|---|
| Open merge request into main; Merge; Close | Merge into main, which only a maintainer could use |
| the merge request's health, kept current | Preview merge |
| Link to this computer; Your unlinked workspaces | Clone a branch |
| Unlink from this computer; Unlink from the other computer | Nothing: a workspace could be written from two computers, and then be unable to push |

## What came in which version

| Version | What changed for you |
|---|---|
| 0.3.0 | The app is named Armature Desktop. An ended registration shows on each workspace. Removing works while the instance cannot be reached, and discarding works signed in, signed out or offline; in 0.2.2 and earlier, discarding was refused when you were signed out, when your registration had ended, or when you had been offline since the app started |
| 0.2.2 | A tool can send you to a workspace's page ([When a tool sends you here](workspaces.md#when-a-tool-sends-you-here)). Tools can write as registered agents ([Register a tool's agent](tools.md#register-a-tools-agent)). Installer files were named `Armature_` up to this version |
| 0.2.1 | Tools the app starts ([Have the app start a tool](tools.md#have-the-app-start-a-tool)). Conflicts are listed, field by field, before you update |
| 0.2.0 | Workspaces linked to one computer, and merge requests ([above](#workspaces-linked-to-one-computer-since-020)). **Push** is offered only when a commit is waiting, and **Update from main** only when `main` has something new |
| 0.1.5 | The names above. Signing out also asks the sign-in provider to end the sign-in. After `not_registered`, the sign-in is kept. The pairing key is hidden until **Show**. **Start the hub** after the hub stops unexpectedly; before, the way back was to quit and open the app again. An unreadable settings file no longer stops the app starting. A workspaces folder holding other files is refused. A day's diagnostic file stops at 16 MB. The cloud-folder warning follows links, and knows iCloud's Desktop and Documents folders |
| 0.1.4 | On an instance for testing, the app asks whether it knows your ID. **Personal checks** lists changes not yet saved. **Start at login** follows the app when it is moved; up to 0.1.3 it did not, and turning the box off and on again put it right |
| 0.1.3 | Checks. After installing it you sign in once more, since the kept sign-in is now tied to the sign-in provider that issued it |
| 0.1.1 | The app trusts the certificate authorities your system trusts, for institutions that inspect TLS |

After moving up from 0.1.2 or earlier, you sign in once more.
