"use client";

import { useId, useState } from "react";
import {
  ArrowUpRight,
  Blocks,
  Braces,
  Database,
  Cloud,
  Layers,
  ShieldCheck,
  ChartNoAxesCombined,
  PenTool,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import Link from "next/link";
import { Particles } from "./Particles";
import { ModeShape } from "./ModeShape";
import { useMotionEnabled } from "./Motion";
import { ScrollStage } from "./ScrollStage";
import { ParticleType } from "./ParticleType";

const modes = [
  {
    name: "Engineer",
    icon: Braces,
    copy: "I connect interfaces, APIs and databases so a product can handle what happens after the first click.",
    to: "/development",
    action: "My engineering approach",
  },
  {
    name: "Trade",
    icon: ChartNoAxesCombined,
    copy: "I study where liquidity collects, watch the reaction at those levels and limit myself to one setup a day.",
    to: "/trading",
    action: "Read the playbooks",
  },
  {
    name: "Secure",
    icon: ShieldCheck,
    copy: "I study cybersecurity to understand where systems trust their inputs and how to protect the data that passes through them.",
    to: "/about",
    action: "About my studies",
  },
  {
    name: "Create",
    icon: PenTool,
    copy: "I turn small product ideas into interfaces people can try, from a puzzle lobby to an image converter.",
    to: "/projects",
    action: "See my projects",
  },
];

export function Modes() {
  const [index, pick] = useState(0);
  const enabled=useMotionEnabled();
  const mode = modes[index];
  return (
    <MotionConfig reducedMotion={enabled?"user":"always"}>
      <section className={"modes mode-" + index} aria-label="Four operating modes">
        <ScrollStage steps={modes.length} onStep={pick}>
        <div className="wrap">
        <div className="tabs" role="tablist" aria-label="Areas of focus">
          {modes.map(({ name, icon: Icon }, i) => (
            <button
              key={name}
              role="tab"
              aria-selected={i === index}
              aria-controls="mode-content"
              id={"mode-" + i}
              tabIndex={i === index ? 0 : -1}
              onClick={() => pick(i)}
              onKeyDown={(e) => {
                const k = e.key,
                  next =
                    k === "ArrowRight"
                      ? (i + 1) % 4
                      : k === "ArrowLeft"
                        ? (i + 3) % 4
                        : k === "Home"
                          ? 0
                          : k === "End"
                            ? 3
                            : -1;
                if (next < 0) return;
                e.preventDefault();
                pick(next);
                document.getElementById("mode-" + next)?.focus();
              }}
            >
              <Icon size={19} />
              {name}
              {i === index && <motion.span layoutId="tab" transition={{ duration: 0.35 }} />}
            </button>
          ))}
        </div>
        <div id="mode-content" role="tabpanel" aria-labelledby={"mode-"+index} tabIndex={0}>
          <div className="mode-details">
            <div className="mode-display">
              <h2>{mode.name}</h2>
              <Particles key={mode.name} label={mode.name.toUpperCase()}/>
            </div>
            <div className="mode-copy" key={index}>
              <p>{mode.copy}</p>
              <Link className="text-link" href={mode.to}>{mode.action} <ArrowUpRight size={18}/></Link>
            </div>
          </div>
          <div className="mode-object"><ModeShape mode={index}/></div>
        </div>
        </div>
        </ScrollStage>
      </section>
    </MotionConfig>
  );
}

const stack = [
  {
    title: "Frontend",
    icon: Layers,
    tools: "HTML, CSS, JavaScript, TypeScript, React, Next.js, Tailwind CSS, Motion, Vite",
    detail: "The interface translates a user’s action into a request and shows what happens next.",
  },
  {
    title: "Backend",
    icon: Blocks,
    tools: "Node.js, Express.js, REST APIs",
    detail: "The server checks the request, applies the product’s rules and sends a useful response.",
  },
  {
    title: "Data",
    icon: Database,
    tools: "MongoDB, Mongoose, Firebase, Prisma, Drizzle ORM, Cloudflare D1",
    detail: "The data model keeps each player’s progress tied to the right game and session.",
  },
  {
    title: "Infrastructure",
    icon: Cloud,
    tools: "Vercel, Cloudflare, Cloudflare Workers",
    detail: "Deployment connects the application to its users and puts static assets close to them.",
  },
];

export function Architecture({ home = false }: { home?: boolean }) {
  const [index, pick] = useState(0);
  const id = useId();
  return (
    <section className="band wrap home-tech">
      <div className="section-top">
        <h2 className={home?"chapter":"title"}><ParticleType>{home?"How it’s built":"The stack"}</ParticleType></h2>
        {home && (
          <Link className="text-link" href="/development">
            Development <ArrowUpRight size={19} />
          </Link>
        )}
      </div>
      <ScrollStage steps={stack.length} onStep={pick}>
      <div className="duo stack">
        <div>
          {stack.map(({ title, icon: Icon, tools }, i) => (
            <button key={title} onClick={() => pick(i)} aria-pressed={i === index} aria-controls={id}
              onKeyDown={(event) => {
                const keys: Record<string, number> = {
                  ArrowUp: (i + stack.length - 1) % stack.length,
                  ArrowDown: (i + 1) % stack.length,
                  Home: 0,
                  End: stack.length - 1,
                };
                const next = keys[event.key];
                if (next === undefined) return;
                event.preventDefault();
                pick(next);
                event.currentTarget.parentElement?.querySelectorAll("button")[next].focus();
              }}>
              <Icon />
              <span>
                {title}
                <small>{tools}</small>
              </span>
            </button>
          ))}
        </div>
        <div className="stack-figure" id={id} data-layer={index}>
          <svg viewBox="0 0 400 324" aria-hidden="true">
            {stack.map(({ title }, i) => (
              <g
                key={title}
                className={i === index ? "active" : ""}
                transform={`translate(0 ${i * 54 + 24 + Math.sign(i - index) * 19})`}
              >
                <path d="M65 62 200 0 335 62 200 124Z" fill="#141517" stroke="currentColor" />
                <path d="M65 62v10l135 62 135-62V62l-135 62Z" fill="#0b0c0e" stroke="currentColor" />
                <path
                  d="M95 62 200 13 305 62 200 110Z"
                  strokeDasharray="3 5"
                  fill="none"
                  stroke="currentColor"
                />
              </g>
            ))}
            <path d="M30 86V248" stroke="#777" strokeDasharray="3 6" />
            <circle cx="30" cy={86 + 54 * index} r="5" fill="var(--acid)" />
          </svg>
          <p aria-live="polite"><span key={index}>{stack[index].detail}</span></p>
        </div>
      </div>
      </ScrollStage>
    </section>
  );
}
