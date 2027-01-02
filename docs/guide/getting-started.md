# Getting started with Armature Desktop

Part of the [Armature user guide](index.md). This page takes you once through the whole cycle: install the app, connect to your instance, make a workspace, let a tool work in it, and send the work for review. Each step links to the page that covers it fully. The words it uses are explained in [How Armature keeps a design](concepts.md).

You need:

- the address of your institution's or project's Armature **instance** (it usually begins `https://api.`), or its start page;
- an account with your institution's sign-in provider, registered on the instance by one of its administrators;
- a tool to work with, such as an item editor. The instance's start page lists the ones it offers, under **Tools that run on your computer**.

## 1. Install the app

Download the file for your system and open it, as [Installing Armature Desktop](../install-desktop.md) describes. The first time, your system warns that it does not know who made the app; that page says how to open it anyway.

## 2. Connect to your instance

The app opens on **Connect**. Paste your instance's address and choose **Look up**. Or, on the instance's start page, choose **Open in Armature Desktop**, which fills in the address for you.

Read the **instance details** the app shows: the instance's name, its address, who signs you in, and whether its version is **Compatible** with the app. If they are what you expected, choose **Connect to** and the instance's name. If not, choose **Not this one**.

More: [Connecting and signing in](connect.md).

## 3. Sign in

Choose **Sign in**. Your browser opens at your institution's sign-in page. Sign in there, then come back to the app, which shows who the instance knows you as. Choose **Go to your workspaces**.

You stay signed in when the app restarts, until you sign out.

## 4. Create a workspace

On **Workspaces**, under **New workspace**, type a short name such as `unit-3`, leave **From** at `main`, and choose **Create workspace**. The app makes a branch on the instance with your name on it, copies the design to this computer, and lists the workspace.

More: [Working in a workspace](workspaces.md).

## 5. Let a tool work in it

Your tools reach the app at `http://127.0.0.1:3101`. A tool that changes the design needs the **pairing key**: open **Pairing**, choose **Copy**, and paste the key where the tool asks for its Armature pairing key.

Work in the tool as usual. Each change it makes is a commit in your workspace, on this computer only. Open the workspace in the app: it counts the commits **to push**.

More: [Your tools](tools.md).

## 6. Push

On the workspace's page, choose **Push**. Your commits go to the instance, each as your tool made it. Until you push, nobody else sees them.

## 7. Ask for your work to be merged

Under **Open merge request into main**, write a message saying what the work holds, such as "Unit 3's items, reviewed", and choose **Open merge request**.

The page now shows the merge request's **health**, what a merge would meet right now. **Ready to merge** means nothing stands in the way. **Has conflicts** means someone else changed the same thing in `main`: choose **Update from main**, resolve the conflicts in your tool, and push again.

If you may merge into `main`, choose **Merge**. Otherwise whoever may does, on the instance, and the page shows when they have.

## 8. Tidy up

Once the work is merged, **Remove…** under **Remove from this computer** takes the workspace off this computer and deletes its branch on the instance, since `main` now has all of it. You can also tick **Remove from this computer afterwards** before choosing **Merge**. <!-- vocabulary-allow: delete -->

## Where to go next

- [Working in a workspace](workspaces.md): updating, conflicts, moving a workspace to another computer
- [Checks](checks.md): the checks your instance may require before a merge, and your own
- [Running the app](running-the-app.md): the tray, new versions, settings, where things are kept
- [When something is refused](refusals.md): every message's code and what to do
