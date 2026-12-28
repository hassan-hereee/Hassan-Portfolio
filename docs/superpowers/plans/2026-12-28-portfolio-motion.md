# Portfolio Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Carry the home page motion and a single custom pointer through the portfolio.

**Architecture:** Share the existing project components and extend the viewport observer across route changes. Use CSS sticky tracks for scroll sequences, retaining direct keyboard and touch controls.

**Tech Stack:** Next.js 16.5.3, React, CSS, GSAP, Playwright.

**Spec:** [Portfolio motion](../specs/2026-12-28-portfolio-motion-design.md)

## Global Constraints

Keep server rendering, the current identity, motion preferences and keyboard navigation. Use installed dependencies. Keep changes local.

## Review Focus

- A direct visit to Development or Projects renders the gallery.
- Back navigation restores a deliberate project choice.
- The custom pointer stays visible when motion is paused or a dialog opens.
- A short viewport never clips a pinned control.
- Changing a dynamic route resynchronizes animation and preserves reading access.

---

### Task 1: Restore the interactive pages

- [x] Reproduce the missing `ProjectIndex` import on both routes with `pnpm exec tsc --noEmit` and the browser.
- [x] Reuse `Work` in `app/{projects,development}/page.tsx`, connect `components/ProjectDemos.tsx` to `app/projects/[slug]/page.tsx` and restore keyboard controls in `components/Explore.tsx`.
- [x] Run `pnpm exec playwright test tests/projects.spec.ts` for previews, history and keyboard selection.

### Task 2: Make the pointer track directly

- [x] Add failing checks to `tests/choreography.spec.ts` for pointer styles on links, dialogs, inputs and the paused site.
- [x] Replace the delayed dot and magnetic displacement in `components/Shell.tsx` and `app/globals.css` with CSS cursor artwork and an optional action label. Recheck pointer tests.

### Task 3: Coordinate page and scroll motion

- [x] Test scroll geometry, final states, resize, route changes and reduced motion in `tests/choreography.spec.ts`.
- [x] Mount `components/SiteMotion.tsx` in `app/layout.tsx` and share entrances, artwork, navigation and closing motion.
- [x] Use `ScrollStage` for the manifesto, modes, stack, charts, walkthroughs and films. Release oversized scenes and preserve manual choices in `scroll-index.ts`.
- [x] Review desktop and phone captures. Lint, typecheck, build, audit and diff checks passed, along with all 52 Chrome tests.

### Deployment handoff

- [x] Verified `.qa/release/hassan-irfan-portfolio-2026-12-28.zip` with a clean frozen install, production build and 18 HTTP checks. The older root ZIP predates these changes.
- [ ] Confirm `SITE_URL` or Vercel’s production domain, review a preview on a physical phone, then publish after approval. Local changes remain uncommitted on `v1`.
