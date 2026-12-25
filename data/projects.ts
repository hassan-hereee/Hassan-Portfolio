export const projects = [
  {
    slug: "puzzroo",
    name: "Puzzroo",
    category: "Backend engineering",
    url: "https://puzzroo-beta.vercel.app/",
    description: "I built the entire backend for Puzzroo, from the daily puzzle schedule to game sessions, progress tracking and leaderboards.",
    tech: ["TypeScript", "NestJS", "Express", "MongoDB", "Mongoose"],
    screens: ["Puzzroo beta lobby", "Daily challenges and past puzzles", "The upgrade overview"],
    story: [
      [
        "One puzzle, many players",
        "The lobby offers Sudoku, Cross Math, Nonogram and Tangram. Players can start a daily challenge or open a past puzzle. My job was to give everyone the same challenge while keeping each person’s progress separate.",
      ],
      [
        "From click to session",
        "I built the API with NestJS and Express. The React client requests a puzzle, and the game module handles the session. I kept challenge generation separate from session management so a new playthrough can refer back to an existing puzzle.",
      ],
      [
        "Progress and completion",
        "I modeled challenges, progress and completions separately in MongoDB with Mongoose. A progress record tracks hints for a specific player and challenge. On completion, the backend records elapsed time, mistakes, hints and the finish time.",
      ],
      [
        "Accounting for guests",
        "Two guests playing the same daily puzzle both lack a user ID. I included the guest ID alongside the user and challenge IDs in a unique compound index. That keeps each guest’s hint count tied to their own attempt.",
      ],
    ],
  },
  {
    slug: "crushsvg",
    name: "CrushSVG",
    category: "Raster to vector",
    url: null,
    description: "An image converter that turns raster artwork into scalable SVG paths.",
    tech: ["Next.js", "TypeScript", "Sharp", "VTracer", "SVG"],
    screens: ["PNG to SVG converter", "Tracing and color controls", "Conversion features"],
    story: [
      [
        "Pixels to paths",
        "A bitmap holds a grid of colors. A vector file describes shapes. The hard part of converting between them is deciding which changes in color belong to an edge and which are noise.",
      ],
      [
        "Preparing the image",
        "The converter checks file type and size before Sharp prepares a PNG. Image analysis and the selected mode inform a tracing preset. The controls expose quality, palette, background and tracing mode.",
      ],
      [
        "Building an SVG",
        "VTracer fits paths to the prepared image. An optimization pass follows, then the converter adds metadata, sanitizes the SVG and checks its dimensions. The output can be inspected as vector markup.",
      ],
      [
        "Where detail matters",
        "Filtering small speckles reduces stray paths but can remove intentional detail. Crisp shapes and photographs need different settings. In a photo, a limited palette produces a stylized interpretation.",
      ],
    ],
  },
  {
    slug: "priority-plus",
    name: "Priority Plus",
    category: "Financial web application",
    url: "https://priorityplus-beta.vercel.app/",
    description:
      "A loan inquiry experience that brings borrowing amounts, savings estimates and illustrative offers into one flow.",
    tech: ["Next.js", "React", "GSAP", "Lenis"],
    screens: ["Borrowing amount and inquiry", "Savings calculator", "Sample loan offers"],
    story: [
      [
        "Start with one question",
        "The first screen pairs the introduction with the first of four inquiry steps. A borrower can drag the amount slider and see the selected value before moving to the loan purpose.",
      ],
      [
        "Explore the numbers",
        "A separate savings calculator puts an estimate alongside the inputs. Further down, sample loan offers give visitors a way to compare options before they reach the frequently asked questions.",
      ],
      [
        "Building the flow",
        "The Next.js page composes the hero, calculator, examples and step-by-step guide as separate React sections. GSAP and Lenis support the scrolling presentation.",
      ],
      [
        "Keeping context",
        "A long financial page can ask for too much at once. The step counter shows how much of the inquiry remains, while links in the header let visitors jump directly to the information they need.",
      ],
    ],
  },
];
export type Project = (typeof projects)[number];
export const screen = (slug: string, index = 0) => "/projects/" + slug + "-" + index + ".webp";
