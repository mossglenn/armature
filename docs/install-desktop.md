# Installing Armature Desktop

For the person who installs the app on their own computer: which file to download, and what your system asks the first time you open it. An instance's start page sends you here with **Get the app**. Everything after installing (connecting to your instance, signing in, your workspaces, your tools) is in [the app's guide](desktop-program.md).

<!-- For maintainers: this page is where an instance sends a person for the app (PROGRAM_RELEASES in app/lib/api/version.ts, the address GET /discover gives as program.releases), served by the project's Pages site from docs/ on main. It is a page of its own, not a section of desktop-program.md, because every installed app refuses an address with a query or a fragment in it (app/lib/desktop/settings.ts, address). Each Desktop release updates the first sentence below (desktop/README.md, Releasing). -->

Download the app from its newest release, [Armature Desktop 0.2.2](https://github.com/mossglenn/armature/releases/tag/desktop-v0.2.2): the file for your system, below. Every earlier version is on [the releases page](https://github.com/mossglenn/armature/releases), titled `Armature Desktop <version>` (`Armature desktop` up to 0.1.4); once Armature itself is released, its releases are there too, titled `Armature <version>`, and they are not the app. If the app says an instance is not compatible, ask whoever runs it which version of the app goes with it.

| System | File (up to 0.2.2, `Armature_` in place of `Armature-Desktop_`) | Notes |
|---|---|---|
| macOS on Apple silicon (M1 and later) | `Armature-Desktop_<version>_aarch64.dmg` | Open it and drag Armature Desktop into Applications |
| macOS on Intel | `Armature-Desktop_<version>_x64.dmg` | The same |
| Windows 10 or 11 | `Armature-Desktop_<version>_x64-setup.exe` | Installs for you alone; needs no administrator of the computer |
| Linux | `Armature-Desktop_<version>_amd64.AppImage`, or the `.deb` | The AppImage installs new versions itself; a `.deb` is replaced by installing the next one |

**The first time you open it,** your system warns that it does not know who made the app, since these builds are not yet signed by Apple or Microsoft. The app's new versions are signed and verified before they install; only the first install asks you to vouch for it.

- **macOS:** open Armature Desktop from Applications. When macOS says it cannot verify the app, choose **Done**, then open **System Settings → Privacy & Security**, scroll to the line about Armature Desktop, and choose **Open Anyway**. If macOS instead says the app "is damaged", it was quarantined by the browser that downloaded it: run `xattr -dr com.apple.quarantine "/Applications/Armature Desktop.app"` in Terminal, then open it again. Once it is open, macOS may ask for your login password so that the app can use the items it keeps in your keychain (your sign-in and the pairing key): enter it and choose **Always Allow**. Until the app is signed by Apple, macOS may ask this again after a new version installs, since it ties those items to the exact build that made them.
- **Windows:** when SmartScreen says "Windows protected your PC", choose **More info**, then **Run anyway**.
- **Linux:** make the AppImage executable (`chmod +x Armature-Desktop_*.AppImage`) and run it; or `sudo apt install ./Armature-Desktop_*.deb`, which also removes the package of 0.2.2 and earlier, `armature`.

Then [connect to your instance](desktop-program.md#connecting-to-your-instance).

## Updating from 0.2.2 or earlier

Up to 0.2.2 the app was installed as "Armature", the name the server product now has; from 0.3.0 it is "Armature Desktop". It keeps its settings, workspaces, sign-in and pairing key, which are kept under its identifier, not its name, and its start at login moves to the new name by itself.

- **macOS:** the update replaces the app where it is, so it stays in Applications as `Armature.app`. You may leave it, or rename it to `Armature Desktop.app` while the app is quit.
- **Windows:** the update installs Armature Desktop beside the old app rather than over it, and gives it no shortcut: the **Armature** shortcuts in the Start menu and on the desktop still open the old app. Once Armature Desktop runs, remove the old one in **Settings → Apps**, where it is listed as **Armature**, and leave **Delete the application data** unticked: that data is Armature Desktop's too. Removing it also removes its shortcuts, so then download `Armature-Desktop_<version>_x64-setup.exe` from the release above and run it once: it installs over Armature Desktop, keeps your data and adds **Armature Desktop** to the Start menu and the desktop.
- **Linux:** the AppImage is replaced where it is and keeps its file name. Installing the new `.deb` removes the old package, `armature`.
