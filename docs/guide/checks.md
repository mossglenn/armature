# Checks

Part of the [Armature user guide](index.md). A **check** is a tool that examines your work and reports on it, a design checker such as Lint for one. The app runs no checks itself and knows no design rules: it waits for each check's report and shows its **result**.

## Reading a result

| Result | Meaning |
|---|---|
| **Passed** | The check found nothing to stop the work |
| **Neutral** | It reported without passing or failing |
| **Failed** | It found something; its summary and the address of its details say what |
| **Could not run** | It reported that it could not examine the work |
| **Waiting for a report** | It has not reported on your latest commit yet |

A result ending **, overridden** was overridden by someone who gave a reason. An **Advisory** check is reported without stopping anything. A **locked** check can be overridden only by an administrator.

## Required checks on your instance

Your instance may require checks to pass before work is merged into `main`, or into another branch. The instance enforces them, not the app. An open merge request shows each one in its health: **Waiting for checks** while one has not reported, **Checks failed** when one failed ([Working in a workspace](workspaces.md#the-merge-requests-health)).

When a merge is stopped by a check, the refusal lists each check: whether it has reported, its result, its summary, and the address of its details.

- `checks_pending`: a check has not reported on your latest commit. Wait for it, then merge again.
- `checks_failed`: a check failed. Read what it found, correct the work in your tool, and push.

Whoever may merge may **override** a check instead: type a reason under **Reason for overriding** beside it, and choose **Merge anyway**, which stays off until every check that stops the merge has its reason. The reason is recorded on the merge into `main`, with your name as its author.

## Your personal checks

You can also require checks of your own pushes, so that nothing leaves this computer until a tool you trust has looked at it. Open **Settings**, and under **Personal checks** choose **Add a check**:

- **Check**: the name the tool reports under, such as `lint/mine`.
- **Workspace**: one workspace, or **Every workspace**.
- **When it has not passed**: **The push is stopped**, or **The push goes on, and says so**.
- **The tool's settings (JSON)**: whatever that tool reads. Write `{}` for none. The app keeps them and never reads them.
- **Why (optional)**: a reason, for your own record.

Choose **Save checks**. Nothing restarts: the next push reads them. <!-- vocabulary-allow: save -->

While a check is **On**, a push is refused, with nothing sent, until that tool has reported on your latest commit and the check has not failed: push again once it has reported. Since the checks are yours, you may always override one: give a reason beside it and choose **Push anyway**. The reason goes with the push, as your own statement on its first commit.

- **To pause a check**, clear **On** and save. <!-- vocabulary-allow: save -->
- **To remove one**, choose **Remove** on it, then **Save checks**. Until you save, the check still stops your pushes; the page lists what you have added, changed or removed and not yet saved, and leaving the page drops those changes. <!-- vocabulary-allow: save -->

### The checks file

The checks are kept in `checks.json` in the workspaces folder, which you may also edit by hand:

```
{ "requirements": [ { "check": "lint/mine", "params": { } } ] }
```

Only the app and you can change that file. No tool can change it through the hub, so no tool can relax what you asked. If the file is edited into something the app cannot read, nothing is pushed until it is put right (`personal_checks_invalid`): the page says where the problem is, and saving on the Settings page replaces the file. <!-- vocabulary-allow: save -->

Next: [Running the app](running-the-app.md).
