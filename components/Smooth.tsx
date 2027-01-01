"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { useMotionEnabled } from "./Motion";

export function Smooth() {
  const motion = useMotionEnabled();
  useEffect(() => {
    if (!motion || matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.documentElement.dataset.motion === "off") return;
    const lenis = new Lenis({
      autoRaf: true,
      duration: .94,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      prevent: node => node.hasAttribute("data-lenis-prevent"),
    });
    const lock = () => {
      if (document.querySelector("dialog[open]")) lenis.stop();
      else lenis.start();
    };
    document.addEventListener("toggle", lock, true);
    lock();
    return () => {
      document.removeEventListener("toggle", lock, true);
      lenis.destroy();
    };
  }, [motion]);
  return null;
}
