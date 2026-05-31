# CLAUDE.md

## Project

**three-body-loader** is a gallery of JavaScript loading animations delivered as copy-pasteable **React code snippets**. Each loader is a small, self-contained component that visitors can preview and lift directly into their own projects.

The animations are inspired by the **three-body problem** — the chaotic, orbital motion of three gravitationally interacting bodies. The visual direction leans on organic, physics-driven motion (orbits, trails, attractors) rather than generic spinners. See `.inspirations/` for the reference projects that shaped this direction.

## Tech stack

- **Astro** — static site / docs shell that hosts the loader gallery and snippet previews.
- **TypeScript (strict)** — `astro/tsconfigs/strict`; applies to all `.astro` / `.ts` / `.tsx` source.

> The stack below is the **intended direction** but is **not yet installed**. Add each piece only when a task needs it, then move it into the list above.
>
> - **@astrojs/react** — required to render loader components (React) and shadcn/ui.
> - **Tailwind CSS v4** — styling for the gallery shell and loader demos (CSS-first config, no `tailwind.config.*`).
> - **shadcn/ui** — gallery UI primitives (dialogs, tabs, copy buttons).

---

## Commands

`bun` is the preferred package manager; `npm` / `npx` are acceptable. Dev server runs at `localhost:4321`.

| Script            | What it does          |
| ----------------- | --------------------- |
| `bun run dev`     | Start the dev server  |
| `bun run build`   | Build the static site |
| `bun run preview` | Preview the build     |

No project-specific scripts yet — add them here as the tooling grows.

## Loaders are React components

Each loader is a React component (canvas / WebGL / SVG / DOM) shipped as a snippet for users to copy. Because Astro renders to static HTML by default, **a loader will not animate unless it ships JS via a `client:*` directive** — see [Troubleshooting](#troubleshooting-display-and-animation-issues). This requires the `@astrojs/react` integration:

```bash
bunx astro add react
```

## Adding shadcn components

shadcn/ui requires `@astrojs/react` and `tailwindcss`. Once those are set up:

```bash
bunx shadcn@latest add <component>
```

Components land in `src/components/ui/`. Import them in `.astro` files with `client:load` (or `client:visible`) since they are React components.

## Import alias

Always use the `@/` alias instead of relative paths. It maps to `src/` and is configured in `tsconfig.json` (add the matching alias to `astro.config.mjs` when one is introduced).

```ts
// ✅ correct
import { OrbitLoader } from "@/components/loaders/OrbitLoader";

// ❌ avoid
import { OrbitLoader } from "../../../components/loaders/OrbitLoader";
```

Applies to `.astro`, `.tsx`, and `.ts` alike.

## Architecture

```
src/
  pages/
    index.astro             # gallery landing page
  layouts/
    Layout.astro            # root HTML shell (<html>, <head>, global meta)
  components/
    Welcome.astro           # starter component (replace as the gallery is built)
    loaders/                # one React component per loader animation (planned)
    ui/                     # shadcn primitives (planned)
  assets/                   # imported assets (svg, images)
public/                     # static assets served at /
.inspirations/              # reference repos (git-ignored) — see below
```

This is still close to the Astro starter; the `loaders/` and `ui/` folders are the planned shape, not yet present.

## File & folder naming

| What                     | Format       | Examples                        |
| ------------------------ | ------------ | ------------------------------- |
| Astro / React components | `PascalCase` | `OrbitLoader.tsx`, `Hero.astro` |
| Pages                    | `kebab-case` | `index.astro`, `[slug].astro`   |
| Lib / utility files      | `kebab-case` | `utils.ts`, `format-date.ts`    |
| Data / config files      | `kebab-case` | `site.ts`, `loaders.ts`         |

## Styling

Once Tailwind v4 is added:

- Use **Tailwind CSS v4** for all styling. Avoid custom CSS unless Tailwind can't cover it.
- Tailwind v4 is CSS-first — there is **no `tailwind.config.*`**. Theme tokens live as CSS custom properties inside `@theme { … }` in the global stylesheet.
- Define brand colours as **oklch** variables inside `@theme`; never hardcode hex/hsl in classes or inline styles — reference a theme variable.
- Use `cn()` from `@/lib/utils` for conditional / overridden class names.

Loader internals (canvas/WebGL draw code) are exempt where Tailwind doesn't apply.

## Troubleshooting display and animation issues

When a loader doesn't animate on the site, the cause is almost always Astro's default static rendering — React components render to HTML on the server and ship **no JS** unless a `client:*` directive is present.

| Directive             | When JS loads                  | Use for                               |
| --------------------- | ------------------------------ | ------------------------------------- |
| `client:load`         | Immediately on page load       | Above-the-fold loaders                |
| `client:idle`         | When browser is idle           | Non-critical UI                       |
| `client:visible`      | When component enters viewport | Below-the-fold loader demos           |
| `client:only="react"` | Immediately, skips SSR         | Loaders using `window`, WebGL, canvas |

Most loaders use canvas / WebGL / `requestAnimationFrame`, so `client:only="react"` or `client:visible` is usually the right choice. If a loader animates in isolation but not on the page, check its directive first.

## `.inspirations/` folder

`.inspirations/` (git-ignored) stores cloned repositories that inspire this project. Read them for design and implementation reference; do **not** copy code wholesale or commit anything from this folder.

- **`math-curve-loaders/`** — a vanilla HTML/CSS/JS gallery of mathematical-curve loaders (rose curves, Lissajous, hypotrochoids, cardioids, Cassini ovals, Fourier paths) with click-to-open modals, per-curve formula notes, and copy-to-clipboard. The primary model for the **gallery + snippet** experience.
- **`matrix/`** — a Next.js dotmatrix loader library distributed as a **shadcn registry** plus manual copy/paste docs. The model for **distributing loaders as installable/copyable components**.

## Project-specific notes

- This project began from the Astro starter (`bun create astro`); much of the scaffold is still the default. Replace starter pieces (`Welcome.astro`, default `index.astro`) as the gallery takes shape.
- Each loader should be self-contained and copy-pasteable — minimise external dependencies inside loader components so a visitor can drop a snippet into any React project.
