"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useMotionEnabled } from "./Motion";

const entrances = [
  ".work", ".modes", ".market-intro", ".home-tech", ".stack", ".films", ".reel",
  ".prose-list section", ".contrast .title", ".about img", ".inquiry label",
  ".study .walkthrough", ".study-body aside", ".study-body section", ".next-study",
  ".book-link", ".prep", ".explorer", ".explore-grid", ".daily li", ".decision",
  ".setups section", ".risk", ".notes section", "footer",
].join(",");

export function SiteMotion() {
  const path = usePathname();
  const motion = useMotionEnabled();
  useEffect(() => {
    if (!motion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // A route template can persist between sibling studies. Observe the new
    // content once per visit and never hide it while the reader scrolls back.
    const nodes = document.querySelectorAll(entrances);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -6% 0px" });
    nodes.forEach(node => observer.observe(node));
    return () => {
      observer.disconnect();
      nodes.forEach(node => node.classList.remove("in-view"));
    };
  }, [motion, path]);
  return null;
}
