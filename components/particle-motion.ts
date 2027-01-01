type Flight = {
  entering: boolean;
  start: number;
  fall: number;
  landX: number;
  floor: number;
  spin: number;
  rise: number;
};

export type Grain = { x: number; y: number; lime: boolean; flight?: Flight };

const tileSize = (pitch: number) => Math.max(2, Math.round(pitch * .82));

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

export function scatter(p: Grain, origin: number, w: number, h: number, pitch: number, now: number, entering = false) {
  if (p.flight && !p.flight.entering) return;
  const size = tileSize(pitch);
  const impulse = Math.max(-.26, Math.min(.26, (p.x + size / 2 - origin) / h));
  const drift = (Math.random() - .5 + impulse) * h;
  const depth = Math.random();
  const floor = h - size - 1 - depth * h * .046;
  const fall = 100 + 390 * Math.sqrt(Math.max(0, (floor - p.y) / h));
  const rise = 700 + depth * 100;
  p.flight = {
    entering,
    start: entering ? now - rise + p.x / w * 175 : now + Math.random() * 50,
    fall, rise, floor,
    spin: Math.sign(drift) * (1 + Math.floor(Math.random() * 3)) * Math.PI / 2,
    landX: Math.max(1, Math.min(w - size - 1, p.x + drift)),
  };
}

// Use elapsed time so a throw runs at the same speed on 60 and 120 Hz displays.
export function paintGrains(ctx: CanvasRenderingContext2D, points: Grain[], pitch: number, now: number) {
  let moving = false;
  const size = tileSize(pitch);
  for (const p of points) {
    let { x, y } = p;
    let angle = 0;
    const f = p.flight;
    if (f) {
      const age = Math.max(0, now - f.start);
      const back = (age - f.rise) / 470;
      if (back >= 1) {
        p.flight = undefined;
      } else {
        moving = true;
        if (back < 0) {
          const t = age / f.fall;
          const slide = Math.min(1, age / (f.fall + 170));
          x += (f.landX - x) * slide * (2 - slide);
          if (t < 1) {
            y += (f.floor - y) * t * t;
            angle = f.spin * t;
          } else {
            const bounce = Math.min(1, (age - f.fall) / 210);
            y = f.floor - (f.floor - y) * .17 * Math.abs(Math.sin(bounce * Math.PI * 2)) * (1 - bounce);
          }
        } else {
          const t = back * back * (3 - 2 * back);
          x += (f.landX - x) * (1 - t) * (1 - t);
          y += (f.floor - y) * (1 - t);
          angle = -f.spin * t * (1 - t);
        }
      }
    }
    const glint = f && !f.entering && f.rise < 721 && now - f.start < f.rise + 245;
    ctx.fillStyle = p.lime || glint ? "#c8ff00" : "#ffffff";
    if (angle) {
      ctx.save();
      ctx.translate(x + size / 2, y + size / 2);
      ctx.rotate(angle);
      x = y = -size / 2;
    }
    ctx.fillRect(x, y, size, size);
    if (angle) ctx.restore();
  }
  return moving;
}
