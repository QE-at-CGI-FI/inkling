# inkling
A todo-app for someone who does not do todos, but needs to manage promises in a personally compatible style. Ain't it great we can now create personalized applications for it all? 

## What it does

- Add a todo in one line. Drop a `#tag` anywhere in the text and it's pulled out automatically — tags don't need to be decided up front, they can emerge later by editing an item.
- Close a one-time todo and it moves to History with the date it was closed.
- Mark a todo as recurring (monthly / quarterly / yearly) via the repeat toggle next to the input. Closing it logs the closed instance to History *and* immediately reopens a fresh copy — no due-date scheduling, just a promise that comes back around.
- Filter the list by tag using the chip bar.
- Reorder open todos by dragging the handle on the left of each row.
- Data is kept in the browser (`localStorage`) — no backend, no account.

## Getting started

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

Built with Next.js (App Router), TypeScript, Tailwind CSS, Zustand (persisted store) and dnd-kit.

## Deployment

Pushing to `main` builds a static export (`next build` with `output: "export"`) and publishes it to GitHub Pages via `.github/workflows/deploy-pages.yml`. One-time setup: in the repo's **Settings → Pages**, set **Source** to **GitHub Actions**. It'll then be served at `https://qe-at-cgi-fi.github.io/inkling/`.

