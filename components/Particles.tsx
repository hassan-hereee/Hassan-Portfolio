"use client";

import { useEffect, useRef } from "react";
import { useMotionEnabled } from "./Motion";
import { type Grain, paintGrains, sampleInk, scatter, sizeCanvas } from "./particle-motion";

function drawMark(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const scale = Math.min(w * .84 / 76, h * .8 / 40);
  ctx.translate((w - 76 * scale) / 2, (h - 40 * scale) / 2);
  ctx.scale(scale, scale);
  ctx.save();
  ctx.transform(1, 0, -.212, 1, 8.4, 0);
  ctx.fill(new Path2D("M0 0H13V14H28V0H41V40H28V25H13V40H0ZM47 0H60V40H47Z"));
  ctx.restore();
  ctx.beginPath();
  ctx.arc(70, 34.5, 5.5, 0, Math.PI * 2);
  ctx.fill();
}

export function Particles({ label = "HI" }: { label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const motion = useMotionEnabled();

  useEffect(() => {
    if (!motion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let points: Grain[] = [];
    let width = 0, height = 0, pitch = 0, frame = 0;
    let visible = false;

    const paint = (now: number) => {
      frame = 0;
      ctx.clearRect(0, 0, width, height);
      if (paintGrains(ctx, points, pitch, now)) frame = requestAnimationFrame(paint);
    };

    const update = () => {
      if (!visible) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const now = performance.now();
      if (w !== width || h !== height) {
        const entering = !points.length;
        width = w;
        height = h;
        pitch = Math.max(3, Math.round(w / (label === "HI" ? 48 : 76)));
        sizeCanvas(canvas, ctx, w, h);
        points = sampleInk(w, h, pitch, mask => {
          if (label === "HI") return drawMark(mask, w, h);
          const title = canvas.parentElement!.querySelector("h1,h2")!;
          const face = getComputedStyle(title).fontFamily;
          mask.font = `100px ${face}`;
          const font = mask.measureText(label);
          const scale = Math.min(w * .97 / font.width, h * .75 / font.actualBoundingBoxAscent);
          mask.scale(scale, scale);
          mask.fillText(label, (w / scale - font.width) / 2, (h / scale + font.actualBoundingBoxAscent) / 2);
        });
        for (const p of points) {
          p.lime = label === "HI" ? p.x > w * .79 : p.x - p.y * .36 > w * .7;
          if (entering) scatter(p, p.x, w, h, pitch, now, true);
        }
        canvas.toggleAttribute("data-painted", points.length > 0);
      }
      if (!frame) paint(now);
    };

    const disturb = (event: PointerEvent) => {
      if (!visible || (event.pointerType === "touch" && event.type !== "pointerdown")) return;
      const radius = Math.min(width * .28, height * .68);
      const { offsetX, offsetY } = event;
      const now = performance.now();
      let changed = false;
      for (const p of points) {
        if ((p.x - offsetX) ** 2 + (p.y - offsetY) ** 2 < radius ** 2) {
          scatter(p, offsetX, width, height, pitch, now);
          changed = true;
        }
      }
      if (changed && !frame) frame = requestAnimationFrame(paint);
    };

    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) update();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    const resize = new ResizeObserver(update);
    view.observe(canvas);
    resize.observe(canvas);
    canvas.addEventListener("pointermove", disturb, { passive: true });
    canvas.addEventListener("pointerdown", disturb, { passive: true });
    if (document.fonts.status === "loading") {
      document.fonts.ready.then(() => {
        width = 0;
        update();
      });
    }
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      view.disconnect();
      resize.disconnect();
      canvas.removeEventListener("pointermove", disturb);
      canvas.removeEventListener("pointerdown", disturb);
      canvas.removeAttribute("data-painted");
      ctx.clearRect(0, 0, width, height);
    };
  }, [label, motion]);

  return <canvas aria-hidden="true" className="particles" ref={ref} />;
}
