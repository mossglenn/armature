# Running the app

Part of the [Armature user guide](index.md). This page covers the app's window, the tray, new versions, the settings, where the app keeps its files, and removing it.

## The window

The sidebar lists the app's pages: **Workspaces** and **Sign in** (for an instance that signs people in) once the app is connected, **Connect** until then, and **Pairing**, **Tools**, **Settings** and **Diagnostics** always. At its foot it says how the hub is doing (**The hub is running**, **The hub is paused**, or why it could not start) and its address, with **Pause the hub** or **Resume the hub**.

While the hub is paused, your tools cannot reach it, and no tool the app starts runs. If the hub stops unexpectedly, the window says so, and **Start the hub** starts it again.

## In the background

Closing the window does not stop the app: it stays in the tray (the menu bar on macOS), so your tools keep their hub. The tray's menu has **Open Armature Desktop**, **Pause the hub** or **Resume the hub**, and **Quit Armature Desktop**. On macOS a click on the icon opens the menu; on Windows a click opens the window, and the menu is on the right button. Quitting stops the hub cleanly first.

Only one copy of the app runs: opening it again brings the running one forward.

> **On a Mac with several accounts:** the app finds a running copy through a file in `/tmp` (`com_mossglenn_armature_si.sock`), which every account on the Mac shares. If another account has the app open, yours still starts, but a second copy you open yourself then runs into the first one's port or folder and says so, instead of bringing the first one's window forward. And an account that makes its file writable by everyone can stop the app opening in the other accounts: there it closes as soon as it opens, after sending that account the folder it was opened from and its command's arguments (never your sign-in or the pairing key). An administrator of the Mac removing the file (`sudo rm /tmp/com_mossglenn_armature_si.sock`) lets it open again.

## Start at login

**Settings → Start at login, in the tray** starts the app when you sign in to your computer, in the tray without a window. It is off until you turn it on. If your system refuses the entry, the settings page says so beside the box, and the app tries again at its next start. The app makes the entry again each time it starts, so it follows the app if you move it.

## New versions

The app looks for a new version when it starts and once a day. When there is one, a notice at the top of the window says which version, and what is new in it. Choose **Install and restart** when it suits you. The hub stops while the new version installs, which takes a few seconds, and your tools reach it again once the app is back.

- While a workspace action is running (a push, an update, a merge request, a removal), the button waits for it, and so does quitting, up to half a minute, so nothing is cut off under it.
- **Settings → Look for a new version** looks at once.
- A new version is installed only if its signature verifies. If an install fails, or a download goes a minute without receiving anything, the app keeps running the version you have, says why, and offers **Try again**.
- If the release channel cannot be reached, or answers without a release, the app says so rather than calling your version the latest, and tries again within the hour.
- On macOS, the first start after a new version installs may ask for your login password for the keychain again: enter it and choose **Always Allow**. [Installing Armature Desktop](../install-desktop.md) says why.
- A `.deb` install on Linux does not look for new versions: install the next package when one is released.

## Settings

| Setting | What it does |
|---|---|
| **Your instance** | The instance the app is connected to. **Connect elsewhere…** and **Sign out** are here ([Connecting and signing in](connect.md)) |
| **Workspaces folder** | Where your workspaces are kept ([below](#where-things-are-kept)) |
| **Port** | The last part of the hub's address, `http://127.0.0.1:3101` unless you change it. Change it if something else on this computer holds that port (`port_in_use`); your tools then need the new address |
| **Older commits kept offline** | How many older commits of your instance each workspace keeps, so that your tools can read the design as it stood at them without a connection. 20 unless you change it |
| **Your ID on** the instance | Only for an instance that signs nobody in ([Connecting and signing in](connect.md#an-instance-for-testing)) |
| **A name for this computer (optional)** | Shown on your instance beside the workspaces linked to this computer ([Working in a workspace](workspaces.md#when-the-other-computer-is-out-of-reach)) |
| **Start at login, in the tray** | [Above](#start-at-login) |
| **Personal checks** | [Checks](checks.md#your-personal-checks) |
| **Versions** | This app's version, the API revision its hub speaks and those your instance serves, and **Look for a new version** |

Choose **Save**. The hub uses the new folder, port and number of older commits from its next start: the page offers **Restart the hub**. <!-- vocabulary-allow: save -->

If the settings file cannot be read, the app still starts. A setting it does not know or cannot use is left out and named in the diagnostic log, and the rest stand. A file that is not readable at all is moved aside, kept beside it as `settings.json.unreadable-<time>`, and the app starts as new: connect again, and name your workspaces folder again if you had chosen one. Your workspaces are untouched either way. <!-- vocabulary-allow: log -->

## Where things are kept

| | macOS | Windows | Linux |
|---|---|---|---|
| The app's data folder (settings, and workspaces unless you choose another folder) | `~/Library/Application Support/com.mossglenn.armature` | `%LOCALAPPDATA%\com.mossglenn.armature` | `~/.local/share/com.mossglenn.armature` |
| The diagnostic log (one file a day, seven kept) | `~/Library/Logs/com.mossglenn.armature` | `%LOCALAPPDATA%\com.mossglenn.armature\logs` | `~/.local/share/com.mossglenn.armature/logs` | <!-- vocabulary-allow: log -->

Keep your workspaces folder out of a folder that Dropbox, OneDrive, iCloud Drive or Google Drive copies to the cloud. Two computers writing one workspace through such a service can damage it, and the app warns when the folder looks like one of theirs, including a Mac's Desktop and Documents folders when iCloud keeps them. <!-- vocabulary-allow: document -->

A folder you name for the workspaces must be empty, or one that already holds this app's workspaces (`folder_in_use`). The app clears leftover temporary files from its folder at every start, and in a folder of other things it could remove some that are not its own.

Naming another folder does not move your workspaces. They stay where they were, with any commits to push, and the app finds none in the new folder; the settings page says so when you save. Merge or remove them first, or move the old folder's contents to the new place before the hub starts again. <!-- vocabulary-allow: save -->

## Diagnostics

**Diagnostics** shows the latest lines of the diagnostic log, and **Open the folder** opens the folder its files are in. Those files are what to send with a report of a problem. A day's file stops at 16 MB and says so on its last line; the page goes on showing the lines that follow. <!-- vocabulary-allow: log -->

## Removing the app

1. Merge or push what you want to keep.
2. Turn off **Settings → Start at login, in the tray** if you turned it on. On macOS and Linux the system's entry would otherwise outlive the app.
3. Quit the app, and remove it as you would any other: drag it to the Trash on macOS; **Settings → Apps** on Windows; remove the AppImage, or `sudo apt remove armature-desktop`, on Linux.

The app's data and its diagnostic log stay in the folders above until you remove them, and its keychain items (service `com.mossglenn.armature`) until you remove them in your system's keychain. <!-- vocabulary-allow: log -->

Next: [When something is refused](refusals.md).
