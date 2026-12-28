"use client";

import { useEffectEvent, useLayoutEffect, useRef, type ReactNode } from "react";
import { useMotionEnabled } from "./Motion";

type Props = {
  children: ReactNode;
  steps: number;
  onStep?: (index: number) => void;
  onProgress?: (progress: number) => void;
};

const clamp = (p: number) => Math.max(0, Math.min(1, p));

/** Native sticky travel. The page keeps ownership of scrolling, including touch and keyboard. */
export function ScrollStage({ children, steps, onStep, onProgress }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const pickedAt = useRef<number | null>(null);
  const paused = useRef(false);
  const motion = useMotionEnabled();
  const step = useEffectEvent((index: number) => onStep?.(index));
  const draw = useEffectEvent((progress: number) => onProgress?.(progress));

  useLayoutEffect(() => {
    const track = root.current!;
    const frame = track.firstElementChild as HTMLElement;
    const line = meter.current!;
    const header = document.querySelector<HTMLElement>(".mast")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!motion || reduced.matches || document.documentElement.dataset.motion === "off") {
      paused.current = true;
      return;
    }

    let top = 0, travel = 0, previous = -1, index = 0, visible = false;
    const update = () => {
      const y = track.getBoundingClientRect().top;
      const progress = travel
        ? clamp((top - y) / travel)
        : clamp((innerHeight * .78 - y) / Math.max(frame.offsetHeight * .82, 1));
      if (progress === previous) return;
      previous = progress;
      // Leave the last part of the hold for reading the completed frame.
      const complete = Math.min(1, progress / .9);
      line.style.transform = `scaleX(${complete})`;
      draw(complete);
      if (!travel) return;

      const next = Math.min(steps - 1, Math.floor(progress * steps));
      if (index === next) return;
      index = next;
      if (pickedAt.current !== null && Math.abs(scrollY - pickedAt.current) < innerHeight * .2) return;
      if (frame.querySelector(":focus-visible") || document.querySelector("dialog[open]")) return;
      // Hover previews can advance with the reel. Explicit playback stays put.
      if (frame.querySelector('[data-playing="true"]')) return;
      pickedAt.current = null;
      step(next);
    };

    const measure = () => {
      const headerHeight = header.offsetHeight;
      const room = innerHeight - headerHeight - frame.offsetHeight;
      top = headerHeight + Math.round(room / 2);
      const stride = Math.min(innerWidth <= 760 ? 180 : 310, innerHeight * .29);
      travel = room >= 40 && innerHeight >= 500 ? Math.round(steps * stride) : 0;
      track.style.setProperty("--pin-top", `${top}px`);
      track.style.setProperty("--travel", `${travel}px`);
      track.toggleAttribute("data-pinned", travel > 0);
      if (visible) update();
    };
    // On resume, restore the space above the reader. Measuring the actual
    // shift also handles browsers that have already anchored the scroll.
    const bottom = paused.current ? track.getBoundingClientRect().bottom : null;
    paused.current = false;
    measure();
    if (travel && bottom !== null && bottom <= header.offsetHeight) {
      window.scrollBy({ top: track.getBoundingClientRect().bottom - bottom, behavior: "instant" });
    }
    const size = new ResizeObserver(measure);
    size.observe(frame);
    size.observe(header);
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        visible = true;
        update();
        window.addEventListener("scroll", update, { passive: true });
      } else if (visible) {
        visible = false;
        window.removeEventListener("scroll", update);
        update();
      }
    });
    visibility.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      size.disconnect();
      visibility.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", update);
      // When pausing midway through a page, keep the visible content in place.
      const preserve = reduced.matches || document.documentElement.dataset.motion === "off";
      const before = frame.getBoundingClientRect().top;
      track.removeAttribute("data-pinned");
      track.style.removeProperty("--pin-top");
      track.style.removeProperty("--travel");
      if (preserve && travel && before < innerHeight) {
        window.scrollBy({ top: frame.getBoundingClientRect().top - before, behavior: "instant" });
      }
    };
  }, [motion, steps]);

  const manual = () => { pickedAt.current = scrollY; };
  return (
    <div className="scroll-scene" ref={root} onClickCapture={manual} onKeyDownCapture={manual}>
      <div className="scene-frame">
        {children}
        <div className="scene-meter" aria-hidden="true"><div ref={meter} /></div>
      </div>
    </div>
  );
}
