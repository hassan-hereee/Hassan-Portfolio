"use client";

// Execute only while parsing the initial HTML. Native dialog controls, focus,
// Escape and the CSS clock all work before the application bundle arrives.
const boot = `(() => {
  const intro = document.currentScript.closest("dialog");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (!intro?.showModal || reduced.matches || document.documentElement.dataset.motion === "off" ||
      location.hash || scrollY > 0 || performance.getEntriesByType("navigation")[0]?.type === "back_forward") return;

  const finish = () => intro.close();
  const restored = () => { if (scrollY > 0) finish(); };
  const complete = event => {
    if (event.target === intro && event.animationName === "intro-exit") finish();
  };
  // A cold renderer can take several frames to present the first pixels.
  // Start the animation clock only when the visitor can see the opening.
  let paint;
  const play = () => {
    paint?.disconnect();
    if (intro.open) intro.dataset.playing = "";
  };
  const startLimit = setTimeout(play, 750);
  const fallback = setTimeout(finish, 3100);
  intro.addEventListener("close", () => {
    paint?.disconnect();
    clearTimeout(startLimit);
    clearTimeout(fallback);
    reduced.removeEventListener("change", finish);
    document.removeEventListener("DOMContentLoaded", restored);
    removeEventListener("scroll", restored);
    removeEventListener("hashchange", finish);
    removeEventListener("pagehide", finish);
    intro.removeEventListener("animationend", complete);
  }, { once: true });
  reduced.addEventListener("change", finish);
  document.addEventListener("DOMContentLoaded", restored, {once: true});
  addEventListener("scroll", restored, {passive: true});
  addEventListener("hashchange", finish);
  addEventListener("pagehide", finish);
  intro.addEventListener("animationend", complete);
  intro.showModal();
  if (window.PerformanceObserver?.supportedEntryTypes?.includes("paint")) {
    paint = new PerformanceObserver(play);
    paint.observe({ type: "paint", buffered: true });
  } else requestAnimationFrame(() => requestAnimationFrame(play));
})();`;

export function IntroScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: boot }}
    />
  );
}
