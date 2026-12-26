"use client";

import { useEffect, useRef } from "react";
import { useMotionEnabled } from "./Motion";

type Block = { x: number; y: number; vx: number; vy: number; lime: boolean };

// Only the interactive mode titles and footer need a live particle field.
export function Particles({ label = "HI" }: { label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const motion = useMotionEnabled();
  useEffect(() => {
    if (!motion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let blocks: Block[] = [];
    let width = 0, height = 0, unit = 0, start = 0, frame = 0;
    let visible = false, mouseX = -500, mouseY = -500;

    function sample() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!visible || !w || !h || (w === width && h === height)) return;
      width = w;
      height = h;
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Sample one pixel per block, independent of display pixel density.
      unit = Math.max(3, Math.ceil(w / 145));
      const mask = document.createElement("canvas");
      const cols = mask.width = Math.ceil(w / unit);
      const rows = mask.height = Math.ceil(h / unit);
      const c = mask.getContext("2d", { willReadFrequently: true })!;
      if (label === "HI") {
        const scale = Math.min(cols * .84 / 76, rows * .84 / 40);
        c.translate((cols - 76 * scale) / 2, (rows - 40 * scale) / 2);
        c.scale(scale, scale);
        c.save();
        c.transform(1, 0, -.212, 1, 8.4, 0);
        c.fill(new Path2D("M0 0H13V14H28V0H41V40H28V25H13V40H0ZM47 0H60V40H47Z"));
        c.restore();
        c.beginPath();
        c.arc(70, 34.5, 5.5, 0, Math.PI * 2);
        c.fill();
      } else {
        const title = canvas.closest(".mode-display")?.querySelector("h2,h1") ?? canvas;
        const face = getComputedStyle(title).fontFamily;
        c.font = `100px ${face}`;
        c.font = `${Math.min(cols * 97 / c.measureText(label).width, rows * 1.02)}px ${face}`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(label, cols / 2, rows * .54);
      }
      const data = c.getImageData(0, 0, cols, rows).data;
      blocks = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (data[(y * cols + x) * 4 + 3] < 110) continue;
          blocks.push({
            x: x * unit, y: y * unit,
            vx: (Math.random() - .5) * w * .3, vy: (Math.random() - .5) * h * .48,
            lime: label === "HI" ? x > cols * .79 : (x - y * .36) > cols * .71,
          });
        }
      }
    }

    function paint(now: number) {
      frame = 0;
      if (!visible) return;
      if (!start) start = now;
      const settle = Math.max(0, 1 - (now - start) / 520) ** 3;
      const cell = Math.max(2, unit - 1);
      ctx!.clearRect(0, 0, width, height);
      for (const p of blocks) {
        const dx = p.x - mouseX, dy = p.y - mouseY;
        const distance = dx * dx + dy * dy;
        const push = distance < 115 ** 2 ? (1 - Math.sqrt(distance) / 115) ** 2 * 2 : 0;
        ctx!.fillStyle = p.lime ? "#c8ff00" : "#ffffff";
        ctx!.fillRect(Math.round(p.x + p.vx * settle + dx * push),
          Math.round(p.y + p.vy * settle + dy * push), cell, cell);
      }
      if (settle > 0) refresh();
    }
    function refresh() {
      if (visible && !frame) frame = requestAnimationFrame(paint);
    }
    function pointer(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
      refresh();
    }
    function leave() {
      mouseX = mouseY = -500;
      refresh();
    }
    function update() {
      sample();
      refresh();
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) update();
    });
    const resize = new ResizeObserver(update);
    io.observe(canvas);
    resize.observe(canvas);
    canvas.addEventListener("pointermove", pointer);
    canvas.addEventListener("pointerleave", leave);
    if (document.fonts.status === "loading") {
      document.fonts.ready.then(() => {
        width = 0;
        if (visible) update();
      });
    }
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      io.disconnect();
      resize.disconnect();
      canvas.removeEventListener("pointermove", pointer);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, [label, motion]);
  return <canvas aria-hidden="true" className="particles" ref={ref} />;
}
