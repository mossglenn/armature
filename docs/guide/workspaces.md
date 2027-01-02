# Working in a workspace

Part of the [Armature user guide](index.md). A workspace is your own copy of the design on this computer, kept as a branch on your instance with your name on it. Your tools change it as you work, and nothing reaches anyone else until you push. [How Armature keeps a design](concepts.md#workspaces-and-merge-requests) explains the idea.

## Your workspaces

**Workspaces** lists yours, each with badges that say what is waiting:

| Badge | Meaning |
|---|---|
| **3 to push** | Three commits on this computer have not been pushed yet |
| **All pushed** | The instance has every commit made here |
| **Changed elsewhere** | The workspace's branch on the instance has commits this computer did not push |
| **Offline** | The instance was not asked: it could not be reached, your sign-in provider could not be reached, or the workspace came from another instance. Its page says which |
| **Signed out**, **Registration ended**, **Not registered** | The instance was not asked, for that reason ([Connecting and signing in](connect.md)) |
| **Linked to another computer**, **Not linked to this computer** | The instance takes this workspace's commits only from another computer, or from none ([below](#move-a-workspace-to-another-computer)) |

**Changed elsewhere** is about the workspace's own branch only. Whether `main` has new work is shown on the workspace's page.

## Create a workspace

Under **New workspace**, type a short **Name**, such as `unit-3`, choose what it starts **From** (usually `main`), and choose **Create workspace**.

The branch on the instance is named after you and the workspace, for example `jdoe_unit-3`. The branch a workspace starts from is its **parent**: it takes updates from its parent and sends its merge requests there, and the page names it, as in **Update from main**. A workspace cannot start from another workspace (`parent_is_workspace`).

## Push your commits

Open a workspace to work with it. The top of its page says how many commits are waiting, or that everything here is on the instance. **Push** sends your commits to the instance, each as your tool made it. It is offered only when a commit is waiting.

If a personal check of yours has not reported yet, or has failed, the push is refused and nothing is sent: push again once it has passed, or override it ([Checks](checks.md)).

## Update from main

While you work, others merge their work into `main`. **Update from main** merges it into your workspace, so that your work fits the current design before you ask for it to be merged. (For a workspace made from another branch, the button names that branch.)

The update card says whether `main` has anything your workspace does not, and how much of it would conflict, and turns the button off when there is nothing to take in. It notices a change on the instance by itself. When the instance could not be asked, the button stays on. You may add a **Message (optional)** for the update's commit.

### When an update would conflict

When your work and someone else's changed the same thing, the page lists each conflict before you update, field by field: the **Starting point**, **Your workspace**'s value, and `main`'s. A record created in both places says "Created in both places, differently." To resolve conflicts:

1. Open the tool you edit those records in, and review and resolve each conflict there.
2. Push.
3. Choose **Update from main** again.

## Open a merge request

When your work is pushed, ask for it to be merged. Under **Open merge request into main**, write a **Message (required)** that says what the work holds; it becomes the merge's own message. Choose **Open merge request**. You may open one for your own workspace whatever your roles; a workspace has at most one open request into a branch (`request_open`).

### The merge request's health

While the request is open, the page shows its **health**: the first thing that would stop a merge right now. The instance works it out each time, and the page reads it again whenever your workspace, `main` or the request changes, so it is always current.

| Health | What to do |
|---|---|
| **Ready to merge** | Nothing stands in the way |
| **Has conflicts** | Update from `main`, resolve the conflicts in your tool, and push |
| **Breaks rules** | The merge would break one of the instance's rules; the page lists them. Correct the records in your tool and push |
| **Update from main first** | `main` has work your workspace has not taken in. Update from `main` |
| **Waiting for checks** | A required check has not reported on your latest commit yet. Wait |
| **Checks failed** | A required check failed; read what it found ([Checks](checks.md)) |
| **Nothing to merge** | `main` already has everything pushed from here. Push more work, or close the request |
| **Its branch is gone**, **main is gone** | A branch the request needs was deleted on the instance. Close the request | <!-- vocabulary-allow: delete -->

### Merge or close

- **Merge** merges the request, if you may merge into `main`. Tick **Remove from this computer afterwards** to take the workspace off this computer once it is merged. If you may not merge, the page says that whoever may merge into `main` does so on the instance, and shows when they have.
- **Close** ends the request without merging. You can open another later.

## Remove a workspace from this computer

**Remove…**, then **Remove**, takes the workspace off this computer once everything is pushed. The app then says what happened on the instance:

- Its branch is deleted there too when its parent already has all of it, as after a merge. <!-- vocabulary-allow: delete -->
- Otherwise the branch is kept there, linked to no computer, and can be linked again, from this computer or another.
- If the branch is not yours to delete, it is kept there. <!-- vocabulary-allow: delete -->
- If the instance cannot be reached, the workspace is still removed here, and its branch stays on the instance, still linked to this computer: to link it again, first choose **Unlink from the other computer** on **Workspaces**.

Removing needs your sign-in, since it tells the instance. Signed out, sign in first, or discard instead ([below](#discard-commits-you-cannot-push)).
- If your registration has ended, or the instance does not know you, only this computer's copy goes. Its files are moved to the discarded folder, and nothing changes on the instance, which still lists the workspace as linked to this computer.

## Discard commits you cannot push

Some commits can never be pushed: the instance is gone, your role on the branch was removed, the workspace was unlinked from this computer while it was away, or a push keeps being refused. **Discard 3 commits and remove…** appears under the removal whenever there are commits to push. It says how many you would give up and asks you to confirm that number; if a tool commits in the meantime, the number changes and you are asked again (`discard_mismatch`). If you can still push, push instead.

Discarding needs no connection and no sign-in, and works after your registration has ended. The instance keeps whatever you had pushed. When it can be reached and you are signed in, the app also clears this computer's link there, so the workspace can be linked again. Otherwise the instance still lists the workspace as linked to this computer: to link it again, first choose **Unlink from the other computer** on **Workspaces**.

Nothing is erased outright. The workspace's files are first moved to the discarded folder, `_discarded` inside your workspaces folder, and the message says where. The app never reads that folder again: empty it when you are sure you no longer want what is in it.

## Move a workspace to another computer

A workspace is linked to one computer. The instance takes writes to it only from the app on that computer, so the same workspace is never changed in two places at once. To work on it from another computer, move it in two steps:

1. On this computer, push everything, then on the workspace's page choose **Unlink…**, then **Unlink**. The copy here goes, and the workspace stays on the instance, linked to no computer.
2. On the other computer, open **Workspaces**. Under **Your unlinked workspaces**, which lists yours that are on no computer, choose **Link to this computer**.

Linking never takes a workspace away from the computer it is on.

### When the other computer is out of reach

If the computer a workspace is linked to is lost, broken or out of reach, **Workspaces** lists it under **Linked to another computer**, with that computer's name and the date it was linked. Choose **Unlink from the other computer…** and confirm. Commits on that computer that were not pushed can no longer be pushed: if you get the computer back, the workspace's page there says so, and **Discard and remove** is the way on. Then link the workspace here.

So that you can tell your computers apart in that list, give each one a name under **Settings → A name for this computer (optional)**. The name is kept on your instance, where everyone on it can read it, so nothing is sent unless you give one. A workspace linked already keeps the name it was linked with.

### Working alongside a colleague

A colleague's workspace is never copied to your computer. Read it on the instance, in [the viewer](viewer.md). To work on the same thing together, each of you works in your own workspace, and you open merge requests into the same branch.

## When a tool sends you here

A tool cannot push, update or open a merge request itself: those belong to the app, because the app holds your sign-in. A tool may instead offer a button that opens the app at the workspace. The app opens the workspace's page, says what the tool asked, marks the action and fills in any message the tool suggested. Nothing happens until you read it and press the button yourself. **Dismiss** ignores it.

If the app is busy with another workspace's action, the request waits in a notice at the top of the window, with **Open the workspace**.

## Working offline

Your tools go on working in your workspaces without a connection: reading, and making commits. What needs the instance waits until it can be reached: pushing, updating, creating, linking and unlinking a workspace, and opening, merging or closing a merge request. A workspace's page says when the instance could not be asked, and why. Removing works offline, once you are signed in ([above](#remove-a-workspace-from-this-computer)); discarding works offline and signed out.

Your tools can also read the design as it stood at older commits while offline, up to the number **Settings → Older commits kept offline** names (20 unless you change it). An older commit than those needs the instance.

Next: [Your tools](tools.md).
