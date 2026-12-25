"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionEnabled } from "./Motion";

/**
 * Lenis smooth scroll wired into GSAP ScrollTrigger so scroll-linked
 * animations stay in sync. Skipped for reduced motion / motion toggle off.
 */
export function Smooth() {
  const motion = useMotionEnabled();
  useEffect(() => {
    if (!motion) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 1.6,
    });
    lenis.on("scroll", ScrollTrigger.update);
    let frame = requestAnimationFrame(function raf(time: number) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    });
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [motion]);
  return null;
}
