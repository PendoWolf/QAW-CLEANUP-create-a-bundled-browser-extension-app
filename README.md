# QAW Tab Notes (bundled browser extension)

A small Chrome extension, Manifest V3, used by QA Wolf to test how Novus sets up a
**bundled** browser extension. Its source is TypeScript in `src/`, and Vite bundles it
into `dist/`, which is what gets loaded into the browser. Nothing in `dist/` is
committed.

## What it does

Save a short note for any tab and see it again later:

- **Popup** (`src/popup/`): the toolbar button's popup. Write a note for the current
  tab, save or delete it, and see your five most recent notes.
- **Options page** (`src/options/`): every note in a searchable table, a setting for
  the on-page banner, and "Delete all notes".
- **Background service worker** (`src/background/service-worker.ts`): keeps the
  toolbar badge count up to date and answers the content script.
- **Content script** (`src/content/content-script.ts`): on a page that has a note,
  shows the note in a dismissible banner.
- Shared storage code is in `src/shared/notes-store.ts`.

`public/manifest.json` is copied into `dist/` unchanged by the build.

## Build and load it

```sh
npm install
npm run build        # type-checks, then bundles src/ into dist/
```

Then open `chrome://extensions`, turn on Developer mode, click **Load unpacked**, and
choose the `dist/` folder.

`npm run dev` rebuilds `dist/` on every change.

## Manifest V3 notes

- Extension pages can only run scripts packaged with the extension: no remote
  scripts, no inline scripts, no `eval`.
- The background script is a module service worker (`"type": "module"`).
- Content scripts are classic scripts, so `content-script.ts` is bundled on its own
  and imports nothing shared with the extension pages.
