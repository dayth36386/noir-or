# Noir-Or

A cinematic, scroll-driven chess tutorial. A hand-modelled 3D chess set plays
each lesson on the board as you scroll: how the pieces move, castling, en
passant, promotion, check and checkmate.

**Live site:** https://noir-or-bay.vercel.app (Thai at
[/th](https://noir-or-bay.vercel.app/th), English at
[/en](https://noir-or-bay.vercel.app/en))

<p align="center">
  <a href="https://noir-or-bay.vercel.app/en">
    <img src="docs/demo.webp" width="800" alt="Scrolling from the opening position through the knight lesson to a four-move checkmate">
  </a>
</p>

- Two languages: Thai (`/th`) and English (`/en`)
- Light and dark themes
- Every move can be replayed from the scoresheet

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/knight.jpg" alt="The knight lesson, with the squares it can reach marked in gold"></td>
    <td width="50%"><img src="docs/screenshots/checkmate.jpg" alt="Check and checkmate lesson at the final move, Qxf7#"></td>
  </tr>
  <tr>
    <td align="center">The knight and the squares it can reach</td>
    <td align="center">Checkmate in four moves, step by step</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/light-theme.jpg" alt="Promotion lesson in Thai with the light theme"></td>
    <td width="50%"><img src="docs/screenshots/hero-th.jpg" alt="Opening page in Thai"></td>
  </tr>
  <tr>
    <td align="center">Light theme</td>
    <td align="center">Thai</td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/mobile-hero.jpg" width="260" alt="Opening page on a phone">
  &nbsp;
  <img src="docs/screenshots/mobile-lesson.jpg" width="260" alt="Knight lesson on a phone">
</p>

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
docs/              demo animation and screenshots for this README
```

## Deployment

GitHub Actions runs lint, format and type checks on every push, then deploys
to Vercel: `main` goes to production at https://noir-or-bay.vercel.app, any
other branch gets a preview link, shown on the run and in the commit's
deployments. The workflow needs a `VERCEL_TOKEN` repository secret. Vercel's
own Git deployments are turned off in `vercel.json` so each push builds once.
