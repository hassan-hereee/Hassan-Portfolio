type Flight = {
  entering: boolean;
  start: number;
  fall: number;
  landX: number;
  floor: number;
  lift: number;
  rise: number;
};

export type Grain = { x: number; y: number; lime: boolean; flight?: Flight };

// Read one pixel per grain. The animation surface itself is never read back.
export function sampleInk(
  width: number, height: number, pitch: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const mask = document.createElement("canvas");
  mask.width = Math.ceil(width / pitch);
  mask.height = Math.ceil(height / pitch);
  const ctx = mask.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.scale(1 / pitch, 1 / pitch);
  draw(ctx);
  const pixels = ctx.getImageData(0, 0, mask.width, mask.height).data;
  const points: Grain[] = [];
  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      if (pixels[(y * mask.width + x) * 4 + 3] >= 108) {
        points.push({ x: x * pitch, y: y * pitch, lime: false });
      }
    }
  }
  return points;
}

export function sizeCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, w: number, h: number) {
  const scale = Math.min(devicePixelRatio, 2, 2560 / w, 1440 / h);
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
}

export function scatter(p: Grain, origin: number, w: number, h: number, now: number, entering = false) {
  if (p.flight && !p.flight.entering) return;
  const drift = (Math.random() - .5) * h * .92;
  const impulse = Math.max(-.23, Math.min(.23, (p.x - origin) / h * .7));
  const depth = Math.random();
  const floor = h * (.925 + depth * .048);
  const fall = 180 + 225 * Math.sqrt(Math.max(0, 1 - p.y / h)) + Math.random() * 78;
  const rise = fall + 230 + depth * 105;
  p.flight = {
    entering,
    start: entering ? now - rise + p.x / w * 175 : now,
    fall, rise, floor,
    lift: Math.min(p.y * .9, h * (.045 + Math.random() * .14)),
    landX: Math.max(1, Math.min(w - 4, p.x + drift + impulse * h)),
  };
}

// Absolute time keeps the throw, two small rebounds and return consistent at
// 60/120 Hz. A stationary pointer cannot hold the letters apart.
export function paintGrains(ctx: CanvasRenderingContext2D, points: Grain[], pitch: number, now: number) {
  let moving = false;
  const cell = Math.max(1.5, pitch * .8);
  for (const p of points) {
    let { x, y } = p;
    let size = cell;
    const f = p.flight;
    if (f) {
      const age = now - f.start;
      const back = (age - f.rise) / 510;
      if (back >= 1) {
        p.flight = undefined;
      } else {
        moving = true;
        if (back < 0) {
          const t = Math.max(0, age / f.fall);
          const slide = Math.min(1, age / f.rise);
          x += (f.landX - x) * slide * (2 - slide);
          if (t < 1) {
            y += (f.floor - y) * t * t - f.lift * 4 * t * (1 - t);
          } else {
            const bounce = Math.min(1, (age - f.fall) / 220);
            y = f.floor - (f.floor - y) * .15 * Math.abs(Math.sin(bounce * Math.PI * 2)) * (1 - bounce);
          }
          size *= 1 - slide * .28;
        } else {
          const t = back * back * (3 - 2 * back);
          x += (f.landX - x) * (1 - t) * (1 - t);
          y += (f.floor - y) * (1 - t);
          size *= .72 + .28 * t;
        }
      }
    }
    const glint = f && !f.entering && f.rise - f.fall < 249 && now - f.start < f.rise + 255;
    ctx.fillStyle = p.lime || glint ? "#c8ff00" : "#ffffff";
    ctx.fillRect(x, y, size, size);
  }
  return moving;
}
