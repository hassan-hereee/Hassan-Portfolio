"use client";

import { useEffect, useRef } from "react";

// Rasterize the field once. The compositor can move the two strands independently
// without projecting thousands of points or copying a canvas on every frame.
export function Waves({ closing = false }: { closing?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const field = ref.current!;
    const observer = new IntersectionObserver(([entry]) => {
      field.classList.toggle("running", entry.isIntersecting);
    });
    observer.observe(field);
    return () => observer.disconnect();
  }, []);
  return (
    <div className={closing ? "waves closing-waves" : "waves"} ref={ref} aria-hidden="true">
      <div className="wave-field">
        <i />
        <i />
      </div>
    </div>
  );
}
