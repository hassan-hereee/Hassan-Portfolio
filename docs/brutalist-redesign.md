# Brutalist-editorial redesign — build plan

Direction (user-approved): black `#070707` canvas + electric lime `#C8FF00`, hairline grid,
pixel/block wordmarks, condensed grotesk headlines, mono indices. Copper world is the anti-reference.

## Waves

### W1 — Foundation
- [ ] Tokens in `app/globals.css`: `--bg #070707`, ink `#fff` / muted `#8f8f8f`, `--acid #C8FF00`, hairline grid guides
- [ ] Sweep `--copper` -> `--acid` across app/ + components/ (9 files, 62 refs)
- [ ] Custom cursor restyle (lime, coarse-pointer safe)
- [ ] Buttons/links/focus/selection in lime

### W2 — Typography
- [ ] Pixel/block display face for wordmarks (hero name, footer, 404, mode readout)
- [ ] Anton stays for condensed grotesk headlines; Public Sans UI; IBM Plex Mono indices

### W3 — The nine animations
- [ ] 1 Skippable preloader, particles resolve into wordmark
- [ ] 2 Custom desktop cursor states (exists - restyle)
- [ ] 3 Hero depth layering + lime word-highlight + prev/next mini card (exists - lime)
- [ ] 4 Scroll-reactive lime voxel swarm at manifesto (exists - recolor)
- [ ] 5 Tabbed 4-mode switcher, indicator bar, morphing pixel readout (exists - recolor/verify)
- [ ] 6 Split-screen sticky showcase: sticky preview stage + 5 capability rows + diagonal arrows
- [ ] 7 9:16 vertical video strip, poster frames, hover/click playback
- [ ] 8 Footer CTA band: email copy, external icon buttons, giant wordmark, back-to-top
- [ ] 9 404/empty route with return-home

### W4 — Engineering
- [ ] Lenis smooth scroll wired to GSAP ScrollTrigger
- [ ] Data-driven config for modes / capability rows / stages / reels
- [ ] Keyboard nav on tabs, carousels, cards; CLS-free image/canvas mount
- [ ] Self-audit: mobile overflow, touch targets >=44px, frame pacing, reduced motion

## Constraints
- NO git commit / NO push.
- Keep product truth: Hassan's real projects, copy, links.
