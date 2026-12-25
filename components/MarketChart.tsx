"use client";

import { useRef, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import type { Market } from "@/data/trading";

const profile = [
  5, 10, 18, 26, 18, 30, 45, 57, 41, 60, 64, 74, 91, 63, 51, 59, 42, 39, 29, 31, 20, 12, 6,
];
const base = [
  47, 52, 43, 35, 38, 45, 59, 66, 58, 49, 40, 32, 41, 52, 61, 57, 62, 46, 37, 39, 31, 22, 18, 21, 17, 28,
  26, 36, 39, 34, 42, 49, 53, 51, 60, 68, 61, 69, 78, 83,
];
const phases = [17, 22, 25, 30, 39];

// Normalized vertical units for diagrams only. No quote or time-series feed.
function candles(gold: boolean, up: boolean, fine: boolean) {
  const close = [...base];
  if (gold)
    close.splice(
      23,
      17,
      ...(up
        ? [24, 31, 34, 32, 35, 36, 33, 39, 41, 48, 46, 53, 57, 55, 58, 64, 68]
        : [17, 18, 22, 24, 27, 26, 32, 37, 43, 45, 51, 55, 59, 56, 64, 67, 70]),
    );
  const flip = (v: number) => (up ? v : 100 - v);
  return close.flatMap((v, i) => {
    const start = i === 0 ? 44 : close[i - 1] + (!gold && (i === 25 || i === 30) ? -1 : 0);
    const low =
      i === 22 ? 9 : i === 11 ? 28 : Math.max(i < 18 ? 28 : 12, Math.min(start, v) - 1.5 - (i % 4));
    const high = Math.min(i < 18 ? 72 : 94, Math.max(start, v) + 2 + ((i * 3) % 5));
    const middle = !gold && i === 30 ? start - 2 : (start + v) / 2 + (i % 2 ? -1 : 1);
    const volume = !gold && (i === 25 || i === 30) ? 6 : i === 22 ? 32 : 12 + ((i * 11) % 17);
    const make = (a: number, b: number, l: number, h: number, vol: number) => ({
      o: flip(a),
      c: flip(b),
      l: flip(up ? l : h),
      h: flip(up ? h : l),
      vol,
    });
    return fine
      ? [
          make(start, middle, Math.min(low, middle), Math.max(start, middle) + 1, volume * 0.7),
          make(
            !gold && i === 30 ? middle - 1 : middle,
            v,
            Math.min(v, middle) - 1,
            Math.max(middle, high),
            volume,
          ),
        ]
      : [make(start, v, low, high, volume)];
  });
}

type ChartProps = {
  market: Market;
  up: boolean;
  step: number;
  fine: boolean;
  summary: string;
  compact?: boolean;
  focus?: number;
};
export default function MarketChart({
  market,
  up,
  step,
  fine,
  summary,
  compact = false,
  focus = -1,
}: ChartProps) {
  const gold = market === "xauusd";
  const [zoom, setZoom] = useState(1);
  const [offset, pan] = useState(0);
  const drag = useRef({ x: 0, p: 0 });
  const data = candles(gold, up, fine);
  const end = gold ? 670 : 744,
    start = 38,
    range = end - start;
  const x = (i: number) => start + (range * (i + 0.5)) / data.length;
  const y = (value: number) => 368 - value * 3.52;
  const limit = range * (zoom - 1);
  const shift = Math.min(limit, Math.max(0, offset));
  const reveal = step === 4 ? end : x((phases[step] + 1) * (fine ? 2 : 1));
  const sweepX = x(fine ? 44 : 22),
    sweepY = y(up ? 9 : 91);
  const price = (value: number) => y(up ? value : 100 - value);
  const entry = gold ? (up ? 39 : 37) : 42;
  const target = gold && up ? 67 : 72;
  const stop = gold && up ? 25 : 30;
  function apply(next: number) {
    setZoom(next);
    pan(range * (next - 1) * 0.6);
  }
  const levels: [string, number][] = [
    [gold ? "London high" : "Asian high", 72],
    [gold ? "London low" : "Asian low", 28],
  ];
  return (
    <figure className={compact ? "chart compact" : "chart"}>
      <div className="chart-top">
        <span className="mono">Illustrative data</span>
        {!compact && (
          <div className="flex">
            <button aria-label="Zoom out" disabled={zoom <= 1} onClick={() => apply(zoom - 0.5)}>
              <Minus size={16} />
            </button>
            <button aria-label="Reset chart" onClick={() => apply(1)}>
              <RotateCcw size={15} />
            </button>
            <button aria-label="Zoom in" disabled={zoom >= 3} onClick={() => apply(zoom + 0.5)}>
              <Plus size={16} />
            </button>
          </div>
        )}
      </div>
      <svg
        viewBox="0 0 820 428"
        role="img"
        aria-label={summary}
        tabIndex={zoom > 1 ? 0 : undefined}
        className={zoom > 1 ? "zoomed" : ""}
        onPointerDown={(e) => {
          if (zoom === 1) return;
          drag.current = { x: e.clientX, p: shift };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            pan(drag.current.p + ((drag.current.x - e.clientX) * 820) / e.currentTarget.clientWidth);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            pan(shift + (e.key === "ArrowRight" ? 60 : -60));
          }
        }}
      >
        <title>{summary}</title>
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            stroke="#ffffff12"
            d={"M22 " + (24 + i * 44) + "H798 M" + (42 + i * 90) + " 22V402"}
          />
        ))}
        <svg x={start} y="0" width={range} height="426" overflow="hidden">
          <g transform={"translate(" + -shift + " 0) scale(" + zoom + " 1) translate(" + -start + " 0)"}>
            <rect x={start} y={y(72)} width={range * 0.45} height={y(28) - y(72)} fill="#c8ff0011" />
            {step === 4 && (
              <g className="trade-zones">
                <rect
                  x={x(fine ? 60 : 30)}
                  y={price(up ? target : entry)}
                  width={range * 0.245}
                  height={(target - entry) * 3.52}
                  fill="#49ad8826"
                />
                <rect
                  x={x(fine ? 60 : 30)}
                  y={price(up ? entry : stop)}
                  width={range * 0.245}
                  height={(entry - stop) * 3.52}
                  fill="#db6a672a"
                />
              </g>
            )}
            {data.map(({ o, c, h, l, vol }, i) => {
              const color = c > o ? "#57bf99" : "#e57c74",
                w = (range / data.length) * 0.62;
              return (
                <g
                  key={i}
                  opacity={x(i) <= reveal ? 1 : 0.085}
                  className="candle"
                  style={{ transitionDelay: i * 3 + "ms", animationDelay: i * 25 + "ms" }}
                  fill={color}
                >
                  <path stroke={color} d={"M" + x(i) + " " + y(h) + "V" + y(l)} strokeWidth="1.5" />
                  <rect
                    x={x(i) - w / 2}
                    y={y(Math.max(o, c))}
                    width={w}
                    height={Math.max(2, Math.abs(y(c) - y(o)))}
                  />
                  <rect x={x(i) - w / 2} y={410 - vol} height={vol} width={w} opacity=".5" />
                </g>
              );
            })}
          </g>
        </svg>
        {levels.map(([name, val]) => (
          <g key={name}>
            <path d={"M28 " + y(val) + "H" + end} stroke="#c8ff00" strokeDasharray="6 6" />
            <text x={34} y={y(val) - 9}>
              {name}
            </text>
          </g>
        ))}
        {step > 0 && (
          <g transform={"translate(" + (start + (sweepX - start) * zoom - shift) + " " + sweepY + ")"}>
            <circle r="12" className="sweep" fill="none" stroke="#c8ff00" strokeWidth="2.5" />
            <text x="19" y="5">
              Sweep
            </text>
          </g>
        )}
        {step >= 2 &&
          [25, 30]
            .slice(0, step - 1)
            .map((i) => (
              <circle
                key={i}
                r="7"
                stroke="#faf4e9"
                strokeWidth="2.2"
                fill="#111"
                cx={start + (x(fine ? i * 2 + 1 : i) - start) * zoom - shift}
                cy={y(data[fine ? i * 2 + 1 : i].c)}
              />
            ))}
        {gold && (
          <g>
            {profile.map((w, i) => (
              <rect
                key={i}
                x={794 - w}
                y={78 + i * 10}
                width={w}
                height="7"
                className="profile-bar"
                style={{ animationDelay: i * 14 + "ms" }}
                fill={i === 12 ? "#f7b575" : i > 5 && i < 18 ? "#7b8e9d" : "#48515c"}
              />
            ))}
            {["VAH", "POC", "VAL"].map((name, i) => (
              <g key={name} opacity={focus < 0 || focus === i ? 1 : 0.55}>
                <path
                  d={"M240 " + (139 + i * 60) + "H794"}
                  stroke={focus === i ? "#c8ff00" : "#bec7cf"}
                  strokeDasharray="3 6"
                />
                <text x="658" y={132 + i * 60}>
                  {name}
                </text>
              </g>
            ))}
          </g>
        )}
        {!gold && step === 4 && (
          <g>
            <text x="754" y={price(66) + (up ? 15 : -6)}>
              TP1
            </text>
            <text x="754" y={price(72) + (up ? -2 : 13)}>
              TP2
            </text>
          </g>
        )}
      </svg>
      {!compact && (
        <figcaption>
          {zoom > 1 ? "Drag or focus the chart and use arrow keys to pan. " : ""}
          {gold ? "London range · New York review" : "Asian range · London review"} ·{" "}
          {fine ? "M1" : gold ? "M5" : "M3"}
        </figcaption>
      )}
    </figure>
  );
}
