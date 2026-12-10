# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server on port 9000
npm run build      # Production build
npm run lint       # ESLint validation
npm run preview    # Preview production build locally
npm test           # Vitest: unit tests plus running the generated scripts in a temp git repo
```

Script generation is pure code in `src/lib/script.ts`; `ExportSection` only renders it. Any change to the generated Bash or PowerShell must keep `src/lib/script.integration.test.ts` green: it executes both scripts for real (skipping a shell that is not installed). On Windows the Bash run takes ~25 s.

## Architecture

This is a **pure client-side SPA** — no backend, no API, no database. All state is ephemeral (React component state, lost on refresh).

**Purpose:** A visual editor for designing GitHub contribution graph patterns. Users draw patterns on a 7×53 grid, then export a bash or PowerShell script that creates git commits on specific dates to reproduce the pattern on GitHub.

**Tech stack:** React 18 + TypeScript, Vite (SWC), Tailwind CSS, shadcn-ui (Radix UI primitives), i18next (en/es), React Router v6. Light/dark comes from the custom `src/components/ThemeProvider.tsx`.

### State flow

`Index.tsx` owns the primary `contributions` state (a map from `YYYY-MM-DD` to a 0–4 level) and the Undo history (`src/lib/history.ts`). Every action that replaces the whole drawing or the year goes through `applyChange`, which saves the previous state first; a stroke on the grid saves it once at `onStrokeStart`. Children receive the state as props and call back via setters:

- `ContributionGrid` — renders the interactive grid; mouse down+drag fills cells
- `ControlPanel` — houses Undo, Random, Clear, Select All, and Gallery buttons
- `RandomPatternDialog` / `PatternGallery` — modals that produce a new contributions array and pass it up
- `ExportSection` — visible only when at least one cell has a value; generates bash or PowerShell scripts

### Path alias

`@/` maps to `src/`. Use this for all internal imports.

### Styling conventions

Colors are defined as HSL CSS variables in `src/index.css` and referenced in `tailwind.config.ts`. Contribution level colors are `--contrib-empty` and `--contrib-level-1` through `--contrib-level-4`. Use `cn()` from `src/lib/utils.ts` for conditional class merging.

### Internationalization

All user-visible strings go through i18next. Translation files are `src/locales/en.json` and `src/locales/es.json`. Use the `useTranslation` hook and add keys to both locale files when adding new UI text.

### Adding shadcn-ui components

Use the shadcn CLI; do not hand-write components into `src/components/ui/`. Only the components the app imports are kept there (unused ones were removed on 2026-12-10); add new ones with the CLI when needed.
