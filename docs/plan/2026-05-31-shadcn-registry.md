# Plan — Distribute orbits as a shadcn registry

**Date:** 2026-05-31
**Status:** Proposed (no code written yet)
**Decisions locked in:**

- **Naming:** kebab-case ids → `@altr/broucke-a12` → `/r/broucke-a12.json`
- **Packaging:** shared core + thin orbit (one reusable engine item; each orbit is a small wrapper that depends on it)
- **Astro role:** showcase / documentation site **and** static host for the registry JSON

---

## 1. Goal

Let anyone install a single orbit loader into their own React project:

```bash
bunx shadcn@latest add https://three-body-loader.pages.dev/r/broucke-a12.json
```

…while this Astro site stays the gallery/docs and serves the registry files.

## 2. Why this works with Astro

A shadcn registry is **just static JSON served over HTTP** — there is no server runtime on the publisher side. Astro serves everything in `public/` at the site root, so:

```
public/r/broucke-a12.json   →   https://yoursite.com/r/broucke-a12.json
```

The shadcn CLI on the **consumer's** machine fetches that JSON and copies the listed source files into their project, rewriting `@/` import aliases to match their `components.json`. The consuming project does **not** need to be Astro — the published artifacts are plain React `.tsx` + `.ts`.

> Confirmed against the `matrix/` inspiration repo, which publishes a shadcn registry the same way (it just happens to use Next.js as its host instead of Astro).

## 3. How shadcn registries work (primer)

Two layers:

| File | Where | Purpose |
| --- | --- | --- |
| `registry.json` | repo root | **Source of truth.** Lists every item and which source files it bundles (by path). |
| `public/r/<name>.json` | generated | **Built artifact** the CLI fetches. Same shape as an item but with file **contents inlined**. |
| `public/r/registry.json` | generated | The index of all items. |

The build step (`shadcn build`) reads `registry.json`, inlines each referenced file's content, and writes `public/r/*.json`.

**Item schema** (`https://ui.shadcn.com/schema/registry-item.json`) — fields we use:

- `name` — the install id, e.g. `broucke-a12`
- `type` — `registry:ui` for components, `registry:lib` for the engine/data
- `title`, `description` — shown in tooling
- `dependencies` — npm deps (e.g. `react`)
- `registryDependencies` — **other registry items** this one needs (this is the "shared core" link)
- `files[]` — `{ path, type, target? }`; `path` points at our source file, `type` decides where it lands in the consumer (`registry:ui` → `components/ui/`, `registry:lib` → `lib/`)
- `meta` — free-form (we'll stash orbit metadata: period, energy, discovered, reference)

## 4. Packaging model — shared core + thin orbit

**One core item**, installed once, reused by every orbit:

- `three-body-core`
  - `src/lib/three-body.ts` → `registry:lib` (RK4 integrator + helpers)
  - `src/components/ui/three-body-loader.tsx` → `registry:ui` (generic canvas renderer)
  - npm `dependencies`: `react`

**One thin item per orbit**, e.g.:

- `broucke-a12`
  - `registryDependencies: ["@altr/three-body-core"]`
  - bundles a single small file with that orbit's **inlined initial conditions**, rendering the core component.

Installing `@altr/broucke-a12` pulls in `three-body-core` automatically (shadcn resolves `registryDependencies` transitively). Installing a second orbit reuses the already-present core instead of duplicating the engine — the reason we chose this model over fully self-contained items.

### The required refactor (the one real constraint)

Today `ThreeBodyLoader` looks the orbit up from the global `threeBodyOrbits` array via an `orbitId` prop. That can't ship — a consumer would have to install the whole catalog. Decouple it:

- **Core component** accepts the orbit **by value**:

  ```tsx
  // src/components/ui/three-body-loader.tsx  (core, generic)
  export interface OrbitConfig {
    initialPositions: Triple<Vec2>;
    initialVelocities: Triple<Vec2>;
    masses: Triple<number>;
  }
  export function ThreeBodyLoader({ orbit, ...visualProps }: { orbit: OrbitConfig } & VisualProps) { … }
  ```

- **Thin orbit component** inlines its own config and renders the core:

  ```tsx
  // published as broucke-a12.tsx
  import { ThreeBodyLoader } from "@/components/ui/three-body-loader";

  const ORBIT = {
    initialPositions: [[-0.337076702, 0], [2.1164029743, 0], [-1.7793262723, 0]],
    initialVelocities: [[0, 0.9174260238], [0, -0.0922665014], [0, -0.8251595224]],
    masses: [1, 1, 1],
  } as const;

  export function BrouckeA12(props) {
    return <ThreeBodyLoader orbit={ORBIT} {...props} />;
  }
  ```

- **The Astro showcase** keeps the convenient catalog: `src/data/three-body-orbits.ts` stays as the gallery's data source, and `index.astro` passes `orbit={...}` into the same core component. Catalog stays internal; it is **not** part of any published item.

> Import paths inside published files must use `@/lib/...` and `@/components/ui/...` — shadcn rewrites those to the consumer's aliases. Both files therefore live under those exact paths in our repo so the imports resolve here too. This means **moving** `src/components/loaders/ThreeBodyLoader.tsx` → `src/components/ui/three-body-loader.tsx` and splitting out a thin wrapper per orbit.

## 5. Target file structure

```
registry.json                              # source of truth (all items)
components.json                             # needed by `shadcn build` (+ lets us add UI primitives here)
src/
  lib/
    three-body.ts                           # core engine  (registry:lib)
  components/
    ui/
      three-body-loader.tsx                 # core renderer (registry:ui)
    orbits/
      broucke-a12.tsx                       # thin per-orbit wrapper (registry:ui)
  data/
    three-body-orbits.ts                    # showcase-only catalog (NOT published)
  pages/
    index.astro                             # gallery / docs
public/
  r/
    registry.json                           # generated index
    three-body-core.json                    # generated
    broucke-a12.json                        # generated
```

## 6. `registry.json` sketch

```jsonc
{
  "$schema": "https://ui.shadcn.com/schema/registry.json",
  "name": "@altr",
  "homepage": "https://yoursite.com",
  "items": [
    {
      "name": "three-body-core",
      "type": "registry:lib",
      "title": "Three-Body Core",
      "description": "RK4 integrator + canvas renderer for planar three-body orbits.",
      "dependencies": ["react"],
      "files": [
        { "path": "src/lib/three-body.ts", "type": "registry:lib" },
        { "path": "src/components/ui/three-body-loader.tsx", "type": "registry:ui" }
      ]
    },
    {
      "name": "broucke-a12",
      "type": "registry:ui",
      "title": "Broucke A 12",
      "description": "Šuvakov–Broucke periodic three-body orbit, AbAbAbAbA (1975).",
      "registryDependencies": ["@altr/three-body-core"],
      "files": [
        { "path": "src/components/orbits/broucke-a12.tsx", "type": "registry:ui" }
      ],
      "meta": {
        "sequence": "Šuvakov - Broucke",
        "period": 42.823219,
        "energy": -0.592101,
        "discovered": 1975,
        "freeGroupElement": "AbAbAbAbA",
        "reference": "R. Broucke, D. Boggs, Celest. Mech. 12, 439 (1975)."
      }
    }
  ]
}
```

## 7. Build step

**Primary: use the official builder** (simplest — no custom code):

```bash
bunx --bun shadcn@latest build            # reads registry.json → writes public/r/*.json
```

Add a script in `package.json`:

```jsonc
"scripts": {
  "registry:build": "shadcn build"
}
```

Run it whenever an orbit is added/changed and commit the generated `public/r/*.json` (so the static host always has them). `shadcn build` requires a `components.json` to exist in the repo.

**Fallback:** if we ever need custom processing (e.g. auto-generating an orbit wrapper from `three-body-orbits.ts`, injecting preview props), hand-roll `scripts/build-registry.ts` like the `matrix/` repo does. Not needed for v1.

### Optional nicety — generate orbit wrappers from the catalog

Rather than hand-writing each `src/components/orbits/<id>.tsx`, a small codegen step could read `three-body-orbits.ts` and emit one wrapper + one `registry.json` entry per orbit. Defer until there are enough orbits to justify it.

## 8. Consumer experience

One-time setup in the consumer's `components.json` (enables the `@altr/...` shorthand):

```jsonc
{
  "registries": {
    "@altr": "https://yoursite.com/r/{name}.json"
  }
}
```

Then:

```bash
bunx shadcn@latest add https://three-body-loader.pages.dev/r/broucke-a12.json
# pulls broucke-a12.tsx + (transitively) three-body-core: three-body.ts + three-body-loader.tsx
```

Without the namespace config, the full-URL form always works:

```bash
bunx --bun shadcn@latest add https://yoursite.com/r/broucke-a12.json
```

## 9. Hosting notes (Astro specifics)

- Files in `public/r/` are served verbatim at `/r/...` — nothing to configure.
- Static `.json` is fine; no CORS issue for the CLI (server-to-server fetch).
- The generated `public/r/*.json` should be **committed** so production has them without a build hook; `registry:build` is re-run on change.
- If we later add a `/registry` docs page listing installs, it reads the same `registry.json`.

## 10. Implementation checklist (when we build)

1. `bunx --bun shadcn@latest init` → creates `components.json` (pick the `@/` aliases; Tailwind v4 already set up).
2. Refactor: move `ThreeBodyLoader` → `src/components/ui/three-body-loader.tsx`, change it to accept `orbit` by value (drop the global-catalog lookup).
3. Add `src/components/orbits/broucke-a12.tsx` (thin wrapper, inlined config).
4. Point `index.astro` at the core component using the catalog (`orbit={...}`).
5. Write `registry.json` (`three-body-core` + `broucke-a12`).
6. Add `"registry:build": "shadcn build"`; run it; commit `public/r/*.json`.
7. Verify locally: `bunx --bun shadcn@latest add http://localhost:4321/r/broucke-a12.json` into a scratch React app (mirror the `smoke:consumer` idea from `matrix/`).
8. Update `CLAUDE.md`: new "Registry" section (build command, naming rule `@altr/<kebab-id>`, the "every orbit is a thin wrapper over `three-body-core`" rule, and "run `registry:build` + commit `public/r/` after touching orbits").

## 11. Open questions

- **Homepage URL / domain** for `registry.json` `homepage` and the consumer's registry URL — what's the deploy domain?
- **Namespace name** — confirm `@altr` (matches the git author name) is what you want users to type.
- **Per-orbit npm deps** — current loader is dependency-free (canvas only); keep it that way so installs stay clean.
- **Versioning** — do we need a `version` per item, or is "latest on the URL" enough for now? (shadcn has no built-in semver; URL = latest.)
```
