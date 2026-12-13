# The tools on the start page

The instance's start page, at `ARMATURE_SITE`, lists the tools people use for the project. Write them in
`tools.json` in this folder:

```json
[
  {
    "name": "Item review",
    "about": "Review assessment items with the rest of the project.",
    "where": "web",
    "link": "https://review.example.org"
  },
  {
    "name": "Lint",
    "about": "Checks a design against the project's rules before you push it.",
    "where": "computer",
    "link": "https://tools.example.org/lint"
  }
]
```

| Field | What it is |
|---|---|
| `name` | What people call the tool, up to 80 characters |
| `about` | What they use it for, in a sentence, up to 300 characters |
| `where` | `web` for a tool opened in the browser; `computer` for one that runs on a person's own computer |
| `link` | The tool's address if it is on the web, or the page to get it from. `http` or `https` only |

The page shows them in this order. A change shows the next time the page is opened; nothing is restarted.
Without the file, the page lists no tools.

**Anyone with the address can read this list, without signing in.** Put no password, key or private link in
it. There is no field for a command or a key, and a tool with any other field is left off: people copy their
pairing key from the desktop app, on their own computer. When a tool is left off, the page says that some
could not be listed, and the viewer's log says which and why (`docker compose logs viewer`).

The file must be readable by the viewer's container, which does not run as you: `chmod 644 tools.json`.

Git ignores `tools.json`: the list belongs to the server it is on, like `docker/.env`. The rest is in
`docs/deployment.md`, "The start page".
