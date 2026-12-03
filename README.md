# Noir-Or

A cinematic, scroll-driven chess tutorial. A hand-modelled 3D chess set plays
each lesson on the board as you scroll: how the pieces move, castling, en
passant, promotion, check and checkmate.

- Two languages: Thai (`/th`) and English (`/en`)
- Light and dark themes
- Every move can be replayed from the scoresheet

## Stack

Next.js 16 (App Router), React 19, Tailwind CSS 4, three.js with
React Three Fiber, drei and postprocessing.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000. The root redirects to `/th` or `/en` based on the
browser language.

## Scripts

| Command                | What it does                     |
| ---------------------- | -------------------------------- |
| `npm run dev`          | Start the dev server             |
| `npm run build`        | Build for production             |
| `npm start`            | Serve the production build       |
| `npm run lint`         | Lint with ESLint                 |
| `npm run lint:fix`     | Lint and fix what can be fixed   |
| `npm run format`       | Format everything with Prettier  |
| `npm run format:check` | Check formatting without writing |
| `npm run typecheck`    | Type-check with TypeScript       |

A Husky pre-commit hook runs ESLint and Prettier on staged files through
lint-staged.

## Project layout

```
src/
  app/[lang]/      pages and root layout per language
  components/      3D scene, scroll director, header controls, lesson panel
  lib/             chess rules, lessons, translations, theme, camera timeline
  proxy.ts         redirects / to the reader's language
public/models/     luxury_chess.glb, the chess set
```

## Deployment

GitHub Actions runs lint, format and type checks on every push, then deploys
to Vercel: `main` goes to production at https://noir-or-bay.vercel.app, any
other branch gets a preview link, shown on the run and in the commit's
deployments. The workflow needs a `VERCEL_TOKEN` repository secret. Vercel's
own Git deployments are turned off in `vercel.json` so each push builds once.
