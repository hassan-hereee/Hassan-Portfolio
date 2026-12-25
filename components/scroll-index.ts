"use client";

import { type RefObject, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionEnabled } from "./Motion";

/**
 * Drives an index from scroll progress across an element, so manual
 * pickers (tabs, rows, stack layers) cycle automatically while scrolling.
 * Clicks/keys still work — the next scroll re-syncs.
 */
export function useScrollIndex(
  ref: RefObject<HTMLElement | null>,
  count: number,
  setIndex: (i: number) => void,
  start = "top 62%",
  end = "bottom 58%",
) {
  const motion = useMotionEnabled();
  useEffect(() => {
    const el = ref.current;
    if (!motion || !el || count < 2) return;
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: el,
      start,
      end,
      onUpdate(self) {
        const i = Math.min(count - 1, Math.floor(self.progress * count));
        setIndex(i);
      },
    });
    return () => trigger.kill();
  }, [motion, count, start, end, ref, setIndex]);
}
