# Your tools

Part of the [Armature user guide](index.md). Armature Desktop changes nothing in the design itself: your tools do, working against the app's hub on this computer. A tool can reach the hub in two ways. You start it yourself and pair it, or you have the app start it for you.

## Pair a tool you start yourself

While the app runs, your tools find its hub at `http://127.0.0.1:3101` (the **Port** under **Settings** changes the last number). A tool that only reads needs nothing more. A tool that changes the design needs the **pairing key**:

1. Open **Pairing**.
2. Choose **Copy**. The key stays hidden until you choose **Show**, and **Copy** works either way.
3. Paste it where the tool asks for its Armature pairing key.

No one will send you a key, and no web page shows it: a key that arrives by email or on a page is not from Armature.

The key stays the same across restarts. **New pairing key…**, then **New pairing key**, makes a new one, after which every paired tool is refused until it is given the new key. Use it if the key was shared by mistake.

**Pairing** also shows your ID on the instance, which a tool sends to say who it works for. When the app cannot show it yet, the page says what is missing: a sign-in, or your ID in the settings.

## Have the app start a tool

Instead of starting a tool and pairing it, you can have the app start it, with the hub's address, your ID and the pairing key given to it. It needs no pairing.

1. Open **Tools**.
2. Give the tool a **Name**, and type its **Command**. The form shows how the app will read the command.
3. Choose **Add the tool**. A window of its own asks you to confirm the command: choose **Add and run**.

The app runs the tool now and every time the hub starts, and stops it before the hub stops.

A command begins with the full path of the program, such as `/usr/local/bin/tool`, or with `armature-node` for a tool written in JavaScript, which then runs on the app's own copy of Node. A name alone, such as `armature-lint`, is refused, because the app has no search path to look a program up on. Put a word with spaces in quotes. For Lint, for example, after building it: <!-- vocabulary-allow: program -->

```
armature-node /path/to/armature-lint/dist/armature-lint.mjs watch
```

Add only a command you would run yourself. A tool the app starts can do whatever a paired tool can: read and change your workspaces as you.

### What a tool's row says

| Badge | Meaning | What you can do |
|---|---|---|
| **Running** | Running since the time shown | **Stop** |
| **Starting again soon** | It ended by itself. The app starts it again after a wait that grows each time, up to a minute | **Start now** skips the wait |
| **Waiting** | The app is not signed in to your instance, so it cannot tell the tool who you are | Sign in: the tool starts then |
| **Could not start** | There is no program at that path, or this account may not run it | Correct the command, or **Try again** once the program is there | <!-- vocabulary-allow: program -->
| **Stopped** | You stopped it. It stays stopped, the next time the app starts too | **Start** |

**Remove…** stops a tool and takes it off the list, once you confirm. What a tool writes is on the **Diagnostics** page, each line under the tool's name. While the hub is paused, no tool runs.

A tool should end when its input closes: that is how the app stops it. A tool that does not is ended by force, and its row then says that it may outlive the app. On Windows, an app ended outright takes every tool with it at once, so a tool there has no moment to finish what it was writing.

The list is kept in `tools.json` in the app's data folder. If that file is edited into something the app cannot read, no tool runs and the page says where the problem is, until the file is put right or removed.

## Register a tool's agent

Some tools make commits as an **agent** of their own, so the history names the tool as the author, working for you. Quiver's drafter is one. The agent must be registered on your instance first, which a tool cannot do itself:

1. On the tool's row, choose **Register its agent…**.
2. Type the **Agent ID** from the tool's own instructions. It begins with `agent:`, such as `agent:quiver/drafter`. You may add a **Name shown for it (optional)**.
3. Choose **Register**.

The agent is registered on the instance in your name, and the row then says which agent the tool writes as. If it was already registered, the app says so and changes nothing. While the hub runs the tool can write as the agent at once; otherwise it can once the hub runs and you next push or create a workspace.

Next: [Checks](checks.md).
