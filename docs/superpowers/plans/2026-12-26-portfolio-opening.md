# Portfolio Opening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the full opening responsive and give visitors working examples of the projects directly on the home page.

**Architecture:** Use precomputed SVG geometry and CSS transforms for the name and the ambient movement. Scope the introduction to the homepage and delay the 3D scene until it is useful. Reuse the case studies and let manual input override scroll selection.

**Tech Stack:** Next.js 16.5, React 19, TypeScript, CSS, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-26-portfolio-opening-design.md`

## Global Constraints

Keep all work local and uncommitted. Use the existing media, links, facts, keyboard controls, motion preferences and phone layouts. No additional runtime dependency.

## Review Focus

- Missing app chunks: the opening still runs, exits and can be skipped.
- Direct links, restored scroll and other routes: no overlay or scroll lock.
- First paint, resize and high pixel densities: no expensive repeated canvas reads or offscreen 3D startup.
- Manual selection and reverse scrolling: user selections remain actionable.
- Narrow phones and wide screens: controls remain visible, focusable and functional.

### Task 1: Opening and hero

**Files:** `app/{layout,page}.tsx`, `components/{Introduction,Hero,Particles,Waves,Manifesto}.tsx`, `components/sculpture.ts`, `app/{hero,home}.css`, `tests/entry.spec.ts`.

**Interfaces:** `Introduction()` renders only on the homepage. The regular heading and links work independently of the opening.

- [x] Run the production baseline and capture first-paint, first-frame, long task and interaction failures.
- [x] Write browser tests for delayed bundles, bounded skip and dismissal, keyboard focus, deep links, other routes and startup work. Verify failure with `npm test -- tests/entry.spec.ts`.
- [x] Replace per-load sampling with an SVG-to-heading transition, make background work proportional to visibility, and protect scrolling during the opening only.
- [x] Rebuild and run the entry suite, inspect the first paint, handoff, skip and hero at phone and desktop sizes.

### Task 2: Work, navigation and proof

**Files:** `components/{Work,Projects,Explore}.tsx`, `components/scroll-index.ts`, `app/{sections,home}.css`, `tests/{site,work}.spec.ts`.

**Interfaces:** The showcase continues linking to each `/projects/[slug]` and offers a hands-on preview using the same data.

- [ ] Reproduce the film and tab failures and add tests for all three project interactions and keyboard return.
- [ ] Implement project previews, explicit-input precedence, reachable film navigation and responsive refinements.
- [ ] Run `npm run build`, `npm test`, `npm run lint`, `npm run typecheck` and visual checks. Compare full production loads against the baseline, including the first frames. Record any limitations.
