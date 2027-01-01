"use client";

import { useEffect, useRef } from "react";
import { useMotionEnabled } from "./Motion";
import { type Grain, paintGrains, sampleInk, scatter, sizeCanvas } from "./particle-motion";

// One temporary surface per active heading. Nesting it inside the type keeps
// the particles aligned with the hero's scale and scroll transforms.
function createSurface(host: HTMLElement, onClear: () => void) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const style = getComputedStyle(host);
  const size = parseFloat(style.fontSize);
  const line = parseFloat(style.lineHeight);
  const pitch = Math.max(3, Math.round(size / 15));
  const pad = Math.ceil(size * .18);
  const w = host.offsetWidth, h = host.offsetHeight;
  const width = w + pad * 2, height = h + pad;
  const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const active = new Map<HTMLElement, { points: Grain[]; top: number; start: number }>();
  let frame = 0;

  canvas.setAttribute("aria-hidden", "true");
  canvas.style.left = `${-pad}px`;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  sizeCanvas(canvas, ctx, width, height);

  const view = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) clear();
  });
  const resize = new ResizeObserver(() => {
    if (host.offsetWidth !== w || host.offsetHeight !== h) clear();
  });

  function clear() {
    cancelAnimationFrame(frame);
    view.disconnect();
    resize.disconnect();
    for (const el of active.keys()) el.style.removeProperty("opacity");
    active.clear();
    canvas.remove();
    onClear();
  }

  const paint = (now: number) => {
    ctx.clearRect(0, 0, width, height);
    for (const [el, { points, top, start }] of active) {
      // Blend back to the original antialiased glyph over the last few frames.
      const fade = Math.min(1, Math.max(0, (now - start - 1140) / 180));
      ctx.save();
      ctx.translate(0, top);
      ctx.globalAlpha = 1 - fade;
      const moving = paintGrains(ctx, points, pitch, now);
      ctx.restore();
      if (!moving || fade === 1) {
        el.style.removeProperty("opacity");
        active.delete(el);
      } else if (fade > 0) {
        el.style.opacity = String(fade);
      }
    }
    if (active.size) frame = requestAnimationFrame(paint);
    else clear();
  };

  function release(el: HTMLElement) {
    if (active.has(el)) return;
    const x = pad + el.offsetLeft;
    const top = el.offsetTop + (el.offsetHeight - line) / 2;
    const advance = el.offsetWidth;
    const letter = el.textContent!.toUpperCase();
    const points = sampleInk(advance + size * .06, line, pitch, mask => {
      mask.font = font;
      const metrics = mask.measureText(letter);
      const baseline = (line + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
      mask.fillText(letter, 0, baseline);
    });
    if (!points.length) return;
    const start = performance.now();
    const lime = style.color === "rgb(200, 255, 0)";
    for (const p of points) {
      p.x += x;
      p.lime = lime;
      scatter(p, x + advance / 2, width, line + pad, pitch, start);
    }
    if (!active.size) {
      host.append(canvas);
      view.observe(host);
      resize.observe(host);
      frame = requestAnimationFrame(paint);
    }
    active.set(el, { points, top, start });
    el.style.opacity = "0";
  }

  return { release, clear };
}

export function ParticleType({ children, title = false }: { children: string; title?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const motion = useMotionEnabled();

  useEffect(() => {
    if (!motion) return;
    const host = ref.current!;
    const glyphs = Array.from(host.querySelectorAll<HTMLElement>(".type-glyph"));
    let surface: ReturnType<typeof createSurface>;
    let previous = -1;

    function disturb(event: PointerEvent) {
      const tap = event.type === "pointerdown";
      if (!tap && event.pointerType === "touch") return;
      const index = glyphs.indexOf(event.target as HTMLElement);
      if (index < 0 || (!tap && previous === index)) return;
      surface ??= createSurface(host, () => { surface = undefined; });
      // Include letters crossed between pointer samples during a quick sweep.
      const sameLine = !tap && previous >= 0 && glyphs[previous].offsetTop === glyphs[index].offsetTop;
      const step = previous > index ? -1 : 1;
      for (let i = sameLine ? previous + step : index; i !== index + step; i += step) {
        surface?.release(glyphs[i]);
      }
      previous = index;
    }

    const leave = () => { previous = -1; };
    host.addEventListener("pointermove", disturb, { passive: true });
    host.addEventListener("pointerdown", disturb, { passive: true });
    host.addEventListener("pointerleave", leave);
    return () => {
      surface?.clear();
      host.removeEventListener("pointermove", disturb);
      host.removeEventListener("pointerdown", disturb);
      host.removeEventListener("pointerleave", leave);
    };
  }, [children, motion]);

  return (
    <span ref={ref} className={title ? "particle-type title-line" : "particle-type"} aria-hidden={title || undefined}>
      {Array.from(children, (letter, i) => letter === " " ? " " : (
        <span className="type-glyph" key={i} style={title ? { animationDelay: `${i * 22}ms` } : undefined}>
          {letter}
        </span>
      ))}
    </span>
  );
}
