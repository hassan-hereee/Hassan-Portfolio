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
    if (!motion || matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.documentElement.dataset.motion === "off") return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({
      duration: .94,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      prevent: node => node.hasAttribute("data-lenis-prevent"),
    });
    // Keep the wheel interpolation and scroll-linked artwork on one clock.
    const tick = (seconds: number) => lenis.raf(seconds * 1000);
    const lock = () => {
      if (document.querySelector("dialog[open]")) lenis.stop();
      else lenis.start();
    };
    document.addEventListener("toggle", lock, true);
    lock();
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    return () => {
      document.removeEventListener("toggle", lock, true);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [motion]);
  return null;
}
