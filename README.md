# GitHub Contribution Graph Designer

**Live: <https://github-commit-drawings.vercel.app/>**

A client-side tool for designing custom patterns on GitHub's contribution graph, then
exporting a script that recreates them as real, backdated commits.

Draw a pattern on a 7×53 grid → generate a Bash or PowerShell script → run it in a local
repository → push. The script uses `git fast-import` to create every commit in a single pass
instead of running `git commit` thousands of times.

> **Educational purpose.** This project exists to learn about how `git fast-import`, commit
> authoring, and GitHub's contribution graph work under the hood. Use it responsibly — on a
> private, disposable repository, not to misrepresent real activity.

## How it works

1. **Draw** — click a cell to cycle its contribution level (0–4), or click-and-drag to fill
   several cells at once. On wide screens the grid resizes itself to the available width via a
   `ResizeObserver`. On phones it keeps large cells and scrolls horizontally: one finger scrolls,
   a tap paints, and the Draw toggle turns the drag into painting.
2. **Generate** — once at least one cell is filled, an export panel appears with a Bash script
   (macOS/Linux) and a PowerShell script (Windows), both producing the same result.
3. **Run** — from the root of an empty private repository, run the script. It streams a
   `git fast-import` payload: one blob + one commit per contribution level per day, chained to
   the previous commit, with the commit date set to noon UTC on the target day. The commits are
   signed with your `git config user.name` and `user.email`, and the script stops if either is
   missing: GitHub only counts a commit on your profile when its email is linked to your account.
4. **Push** — the script prints the exact `git push` command to run when it's done.

### Why `git fast-import` instead of looping `git commit --date=...`?

Looping `git commit` thousands of times means spawning a new git process, writing a tree, and
updating refs on every iteration — slow, and easy to get wrong with pre-commit hooks or
worktree state. `git fast-import` takes a single stream of `blob`/`commit` records and builds the
whole history in one pass, which is both faster and closer to how tools like `git filter-repo`
work internally.

## Tech stack

- **Vite** (SWC) + **React 18** + **TypeScript**
- **Tailwind CSS** + **shadcn-ui** (Radix UI primitives)
- **i18next** / **react-i18next** — English and Spanish, with browser language detection
- A small custom `ThemeProvider`: light/dark, persisted to `localStorage`
- **React Router v6** (the app itself has no network calls; all state is in-memory)

No backend, no database: everything happens in the browser, and the contribution data never
leaves the page except as a script you download or copy.

## Design notes

- All colors are HSL CSS custom properties (`src/index.css`), so the whole "Terminal Garden"
  theme — including the GitHub-style contribution level colors — can be reskinned by editing a
  handful of variables, in both light and dark mode.
- The grid, month labels, and day labels are computed from `Date` arithmetic rather than
  hardcoded per year, so leap years and different start-of-week offsets are handled
  automatically.

## Running locally

```sh
npm install
npm run dev      # starts the dev server on http://localhost:9000
```

Other scripts:

```sh
npm run build     # production build to dist/
npm run preview   # preview the production build locally
npm run lint       # ESLint
npm test           # Vitest
```

The script generator lives in `src/lib/script.ts`. Its unit tests check the generated text, and
`script.integration.test.ts` runs the generated Bash and PowerShell scripts against a throwaway
git repository and checks the commits they leave (dates, message, author). Each shell is skipped
when it is not installed.

## Deployment

Deployed on Vercel at <https://github-commit-drawings.vercel.app/>, built from `main`.

The app is a static SPA and deploys cleanly there:

1. Import this repository in Vercel (framework preset: Vite).
2. Build command `npm run build`, output directory `dist` (both auto-detected).
3. `vercel.json` includes a rewrite so client-side routes fall back to `index.html`.

## License

MIT
