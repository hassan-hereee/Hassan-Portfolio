"use client";

import { type RefObject, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionEnabled } from "./Motion";

/**
 * Return a manual picker for clicks, keys and swipes. A focus scroll or
 * residual momentum must not immediately undo the visitor's selection.
 */
export function useScrollIndex(
  ref: RefObject<HTMLElement | null>,
  count: number,
  setIndex: (i: number) => void,
  start = "top 62%",
  end = "bottom 58%",
  manual = setIndex,
) {
  const motion = useMotionEnabled();
  const pickedAt = useRef<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!motion || !el || count < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: el,
      start,
      end,
      onUpdate(self) {
        if (document.querySelector("dialog[open]")) return;
        if (pickedAt.current !== null) {
          // A jump back to the hero must keep its shared project link intact.
          if (!self.isActive) return;
          if (Math.abs(window.scrollY - pickedAt.current) < Math.max(72, innerHeight * .14)) return;
          pickedAt.current = null;
        }
        if (el.querySelector('[role="tab"]:focus-visible')) return;
        const i = Math.min(count - 1, Math.floor(self.progress * count));
        setIndex(i);
      },
    });
    return () => trigger.kill();
  }, [motion, count, start, end, ref, setIndex]);
  return (index: number) => {
    pickedAt.current = window.scrollY;
    manual(index);
  };
}
