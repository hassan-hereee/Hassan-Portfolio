import type { CSSProperties } from "react";
import { IntroScript } from "./IntroScript";

// Twelve rows per letter. The two halves of each cell travel independently.
// This module runs at prerender time, with no font or pixel reads on the device.
const glyphs = {
  H: ["##..##", "##..##", "##..##", "##..##", "##..##", "######",
      "######", "##..##", "##..##", "##..##", "##..##", "##..##"],
  A: ["..##..", ".####.", ".####.", ".####.", "##..##", "##..##",
      "##..##", "######", "######", "##..##", "##..##", "##..##"],
  S: [".####.", "######", "##..##", "##..##", "##....", ".####.",
      ".#####", "....##", "##..##", "##..##", "######", ".####."],
  N: ["##..##", "##..##", "###.##", "###.##", "###.##", "######",
      "######", "##.###", "##.###", "##.###", "##..##", "##..##"],
  I: ["##", "##", "##", "##", "##", "##", "##", "##", "##", "##", "##", "##"],
  R: ["#####.", "######", "##..##", "##..##", "##..##", "#####.",
      "#####.", "##..##", "##..##", "##..##", "##..##", "##..##"],
  F: ["######", "######", "##....", "##....", "##....", "#####.",
      "#####.", "##....", "##....", "##....", "##....", "##...."],
};

// Each path is a scattered subset of a word. Only these few layers move.
const origins = [
  [-7, -11], [3, 13], [-4, 6], [7, -6], [-1, -15],
  [9, 5], [-8, 2], [4, -11], [-5, 12], [1, 5],
];

function word(letters: (keyof typeof glyphs)[]) {
  const paths = origins.map(() => "");
  let offset = 0;
  let seed = 157;
  for (const letter of letters) {
    const rows = glyphs[letter];
    for (let y = 0; y < rows.length * 2; y++) {
      const row = rows[Math.floor(y / 2)];
      for (let x = 0; x < row.length * 2; x++) {
        if (row[Math.floor(x / 2)] !== "#") continue;
        seed = (seed * 16807) % 2147483647;
        paths[seed % origins.length] += `M${(offset + x) * 10} ${y * 10 + 4}h8`;
      }
    }
    offset += rows[0].length * 2 + 1;
  }
  return { width: (offset - 1) * 10 - 2, paths };
}

const words = [word(["H", "A", "S", "S", "A", "N"]), word(["I", "R", "F", "A", "N"])];

export function Introduction() {
  return (
    <dialog className="intro" aria-label="Hassan Irfan" data-lenis-prevent suppressHydrationWarning>
      <p className="intro-meta mono">Full stack developer &amp; trader</p>
      <div className="intro-name" aria-hidden="true">
        {words.map(({ width, paths }, side) => (
          <div className="intro-word" key={side}>
            {paths.map((path, layer) => {
              const [x, y] = origins[layer];
              const style = {
                "--x": `${side ? -x : x}vw`,
                "--y": `${y}svh`,
                "--delay": `${(layer % 5) * 28}ms`,
              } as CSSProperties;
              return (
                <svg key={layer} viewBox={`0 0 ${width} 238`} preserveAspectRatio="none" style={style}>
                  <path d={path} stroke="currentColor" strokeWidth="8" />
                </svg>
              );
            })}
          </div>
        ))}
      </div>
      <form method="dialog">
        <button type="submit" className="skip-intro mono">Skip intro</button>
      </form>
      <span className="intro-progress" aria-hidden="true" />
      <IntroScript />
    </dialog>
  );
}
