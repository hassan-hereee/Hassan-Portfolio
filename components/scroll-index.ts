"use client";

import { type RefObject, useEffect, useRef } from "react";
import { useMotionEnabled } from "./Motion";

/**
 * Return a manual picker for clicks, keys and swipes. A focus scroll or
 * residual momentum must not immediately undo the visitor's selection.
 */
export function useScrollIndex(
  ref: RefObject<HTMLElement | null>,
  count: number,
  setIndex: (i: number) => void,
  manual: (i: number) => void,
) {
  const motion = useMotionEnabled();
  const pickedAt = useRef<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!motion || !el || count < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = -1;
    const update = () => {
      const { top, height } = el.getBoundingClientRect();
      // From the top row at 70% to the last row at 55% of the viewport.
      const progress = (innerHeight * .7 - top) / (height + innerHeight * .15);
      if (pickedAt.current !== null) {
        if (progress <= 0 || progress >= 1 || Math.abs(scrollY - pickedAt.current) < Math.max(72, innerHeight * .14)) return;
        pickedAt.current = null;
        last = -1;
      }
      const index = Math.max(0, Math.min(count - 1, Math.floor(progress * count)));
      if (index === last || document.querySelector("dialog[open]") || el.querySelector('[role="tab"]:focus-visible')) return;
      last = index;
      setIndex(index);
    };
    const stop = () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return stop();
      update();
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [motion, count, ref, setIndex]);
  return (index: number) => {
    pickedAt.current = window.scrollY;
    manual(index);
  };
}
