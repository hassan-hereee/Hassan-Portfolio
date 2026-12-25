"use client";

import { useEffect, useRef } from "react";
import { useMotionEnabled } from "./Motion";

export function Particles({ intro = false, label = "HI" }: { intro?: boolean; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const motion=useMotionEnabled();
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx || !motion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (intro) {
      try {
        if (sessionStorage.getItem("hi-intro")) return;
        sessionStorage.setItem("hi-intro", "1");
      } catch {}
      if (performance.now() > 2600 || window.scrollY > 50 || location.hash) return;
      document.body.classList.add("entering");
    }
    let points: { x: number; y: number; vx: number; vy: number; warm: boolean }[] = [];
    let width = 0,
      height = 0,
      unit = 0,
      start = 0,
      frame = 0,
      visible = intro,
      mouseX = -500,
      mouseY = -500;
    let stale = true;
    function size() {
      if (!visible) {
        stale = true;
        return;
      }
      stale = false;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      canvas.width = width;
      canvas.height = height;
      const source = document.createElement("canvas");
      source.width = width;
      source.height = height;
      const c = source.getContext("2d")!;
      c.fillStyle = "white";
      if (label === "HI") {
        const scale = Math.min(
          (intro ? Math.min(165, width * 0.35) : width * 0.84) / 76,
          (height * 0.84) / 40,
        );
        c.translate((width - 76 * scale) / 2, (height - 40 * scale) / 2);
        c.scale(scale, scale);
        c.transform(1, 0, -0.212, 1, 8.4, 0);
        c.fill(new Path2D("M0 0H13V14H28V0H41V40H28V25H13V40H0ZM47 0H60V40H47Z"));
        c.resetTransform();
        c.beginPath();
        c.arc(width / 2 + 32 * scale, height / 2 + 14 * scale, 5 * scale, 0, Math.PI * 2);
        c.fill();
      } else {
        const font = getComputedStyle(
          canvas.closest(".mode-display")?.querySelector("h2,h1") ?? canvas,
        ).fontFamily;
        c.font = "100px " + font;
        const fontSize = Math.min(((width * 0.97) / c.measureText(label).width) * 100, height * 1.02);
        c.font = fontSize + "px " + font;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(label, width / 2, height * 0.54);
      }
      unit = intro ? 3 : Math.max(3, Math.ceil(width / 170));
      const data = c.getImageData(0, 0, width, height).data;
      points = [];
      for (let y = 0; y < height; y += unit)
        for (let x = 0; x < width; x += unit) {
          if (data[(y * width + x) * 4 + 3] > 100)
            points.push({
              x,
              y,
              vx: (Math.random() - 0.5) * width * 0.55,
              vy: (Math.random() - 0.5) * height * 0.85,
              warm: Math.random() > 0.75,
            });
        }
    }
    function paint(now: number) {
      frame=0;
      if (!visible) return;
      if (!start) start = now;
      const t = (now - start) / (intro ? 1600 : 780);
      const disperse =
        Math.pow(Math.max(0, 1 - t * 2.4), 3) + (intro ? Math.pow(Math.max(0, t - 0.6) * 6, 3) : 0);
      ctx!.clearRect(0, 0, width, height);
      for (const p of points) {
        const dx = p.x - mouseX,
          dy = p.y - mouseY;
        const f = Math.pow(Math.max(0, 1 - Math.hypot(dx, dy) / 115), 2);
        ctx!.fillStyle = p.warm ? "#c8ff00" : "#f1f0ea";
        ctx!.fillRect(
          p.x + p.vx * disperse + dx * f * 2,
          p.y + p.vy * disperse + dy * f * 2,
          unit * 0.8,
          unit * 0.8,
        );
      }
      frame = t < 1 ? requestAnimationFrame(paint) : 0;
    }
    function refresh() {
      if (!frame && visible) frame = requestAnimationFrame(paint);
    }
    function pointer(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      mouseX = e.clientX - r.left;
      mouseY = e.clientY - r.top;
      refresh();
    }
    function leave() {
      mouseX = mouseY = -500;
      refresh();
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && stale) size();
      refresh();
    });
    const resize = new ResizeObserver(() => {
      size();
      refresh();
    });
    if (!intro) {
      io.observe(canvas);
      canvas.addEventListener("pointermove", pointer);
      canvas.addEventListener("pointerleave", leave);
    }
    resize.observe(canvas);
    size();
    refresh();
    document.fonts.ready.then(() => {
      if (canvas.isConnected && !intro) {
        size();
        refresh();
      }
    });
    const timeout = intro
      ? setTimeout(() => document.body.classList.remove("entering"), 1760)
      : undefined;
    return () => {
      visible = false;
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      io.disconnect();
      resize.disconnect();
      canvas.removeEventListener("pointermove", pointer);
      canvas.removeEventListener("pointerleave", leave);
      if (intro) document.body.classList.remove("entering");
    };
  }, [intro, label, motion]);
  return <canvas aria-hidden="true" className={intro ? "intro-canvas" : "particles"} ref={ref} />;
}
