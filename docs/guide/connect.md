# Connecting and signing in

Part of the [Armature user guide](index.md). Armature Desktop works with one instance at a time. This page covers connecting to it, signing in and out, and connecting to a different one.

## Connect to your instance

The app opens on **Connect** until it is connected. Paste the address you were given, which usually begins `https://api.`, and choose **Look up**. Or open your instance's start page and choose **Open in Armature Desktop**: the app opens with the address filled in, and says that a link asked to connect there.

The app then shows the **instance details**. Read them before you connect, because a link can come from anywhere, and the app connects to nothing until you confirm:

- **Address**: always the one you typed or the link brought. If the instance says its address is a different one, the app warns you. Connect only if the address is the one you were given.
- **Signs you in at**: your institution's sign-in provider. An instance that says **No sign-in (for testing only)** is for trying Armature out, not for real work ([below](#an-instance-for-testing)).
- **Versions**: **Compatible** when this version of the app works with the instance. **Not compatible** says which versions each side speaks, and where to get a version of the app that matches.

Choose **Connect to** and the instance's name, or **Not this one**. The app does not connect to an instance that is **Not compatible**.

The app connects only to exactly what it showed you. If the instance's details change between looking up and connecting, it refuses (`profile_changed`): choose **Look up** again and read the new details. Changing the address also withdraws what was shown.

## Sign in

Choose **Sign in**. Your browser opens at your sign-in provider. Sign in there; the browser then says you can return to the app, and the app shows how the instance knows you. Choose **Go to your workspaces**.

- While the app waits, **Cancel the sign-in** ends the wait, for when you closed the browser tab or changed your mind. If no browser opened, the page gives the address to open yourself.
- If your provider will not let the app keep you signed in, the app offers **Sign in without staying signed in**. You then sign in again whenever that sign-in expires, and the page says so.
- If the instance does not know you yet, it says so (`not_registered`). Ask an administrator of the instance to register you. Your sign-in is kept, so once you are registered choose **Try again** without signing in again.

You stay signed in across restarts. The app keeps your sign-in in your system's keychain (the macOS Keychain, the Windows Credential Manager, or the Secret Service on Linux), never in a file. The sign-in is kept for your instance and its sign-in provider together: if your instance changes its provider, you sign in again. The app signs in only at a provider reached over `https`. <!-- vocabulary-allow: credential -->

## Sign out

**Settings → Sign out** removes your sign-in from the keychain, and asks your sign-in provider to end it too where the provider offers that. If the keychain refuses to give the sign-in up, the app says so, since you would otherwise be signed in again at the next start.

Signing out changes nothing in your workspaces: they and their commits stay on this computer. Pushing, updating and merging wait until you sign in again.

## An instance for testing

An instance that signs nobody in asks **Who are you on** followed by its name: type your ID there and choose **Continue**. The app asks the instance whether it knows that ID. If it does not, it says so: nothing can be created, pushed or merged as an ID the instance does not know. Correct it, choose **Go on with it** to keep it anyway, or ask an administrator of the instance to register you. You can change the ID later under **Settings**, as **Your ID on** the instance.

## Connect to a different instance

**Settings → Connect elsewhere…** opens **Connect** again. This works only while no workspace exists on this computer, since each workspace belongs to the instance it came from (`workspaces_exist`). Merge or remove your workspaces first.

Next: [Working in a workspace](workspaces.md).
