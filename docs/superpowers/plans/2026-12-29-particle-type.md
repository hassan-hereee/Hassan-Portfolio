# Particle Lettering Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every portfolio page a relevant entrance and lettering that falls apart on contact and reforms.

**Architecture:** Share a bounded Canvas 2D simulation across dotted artwork and solid display type. Use real HTML glyphs at rest, then draw affected glyphs over their original location during interaction. Coordinate entrance styles with the page artwork.

**Tech Stack:** Next.js 16.5.3, React 19, TypeScript, CSS and Playwright.

**Spec:** [Particle lettering and page entrances](../specs/2026-12-29-particle-type-design.md)

## Global Constraints

Preserve the home opening, visual identity, static HTML, native scrolling and custom cursor. Add no dependencies. Work locally on `v1`.

## Review Focus

- A still pointer allows complete reassembly.
- Pausing halfway restores the text immediately.
- Touch and quick sweeps work without blocking scrolling or links.
- Resizing and navigating during a burst leave no missing letters.
- Reopening a related case study plays its own entrance.

---

### Task 1: Falling particles

- [x] Add `tests/particle-type.spec.ts` for a mode word and the HI mark. Measure visible pixels gathering at the floor and returning at rest. Verify the old repulsion fails.
- [x] Share the scatter, bounce and return timeline in `components/particle-motion.ts`. Adapt `components/Particles.tsx` and associated CSS to run only when visible and moving. Show the underlying art if a canvas cannot draw.
- [x] Verify the new behavior, including stationary input, touch and motion pause, in Chrome.

### Task 2: Solid titles

- [x] Test partial letter loss and restoration, scrolling, navigation and fallback text on the home page, inner pages and chapter headings. Verify failures before implementation.
- [x] Implement `ParticleType` in `components/ParticleType.tsx` and attach it to `Hero`, `PageTitle` and the display headings. Share the first task's timeline and keep the footprint of each word constant.
- [x] Check pause, resize, reduced motion, page transitions and typing in Contact.

### Task 3: Page entrances and release

- [x] Test entrance differences across routes, sibling navigation and disabled motion.
- [x] Coordinate typography and artwork in `components/PageTitle.tsx`, the page routes and `app/motion.css`. Preserve the intro replay, hash links and the ability to use controls before animations finish.
- [x] Review desktop and phone captures. Run `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test` with Chrome, WebKit touch checks, and `git diff --check`. Package the verified local revision for review without publishing it.
