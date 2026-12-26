"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
} from "lucide-react";
import { projects, screen, type Project } from "@/data/projects";
import { useMotionEnabled } from "./Motion";

export function ProjectIndex({ home = false }: { home?: boolean }) {
  const [index, select] = useState(0);
  const selected = projects[index];
  return (
    <section className={"wrap project-index" + (home ? " band" : "")} aria-label="Project index">
      {home && (
        <div className="section-top">
          <h2 className="title">Selected work</h2>
          <Link className="text-link" href="/projects">
            All projects <ArrowUpRight size={18} />
          </Link>
        </div>
      )}
      <div className="showcase">
        <div className="project-rows">
          {projects.map((project, i) => (
            <Link
              key={project.slug}
              data-cursor="Case study"
              href={"/projects/" + project.slug}
              className={index === i ? "chosen" : ""}
              onPointerEnter={() => select(i)}
              onFocus={() => select(i)}
            >
              <span className="mono">0{i + 1}</span>
              <span>
                {project.name}
                <small>{project.category}</small>
              </span>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
        <Link
          href={"/projects/" + selected.slug}
          data-cursor="Case study"
          className={"stage " + selected.slug}
          aria-label={"Open " + selected.name + " case study"}
        >
          <Image
            width={1280}
            height={800}
            src={screen(selected.slug)}
            unoptimized
            key={index}
            alt={selected.screens[0]}
          />
        </Link>
      </div>
    </section>
  );
}

function Clip({ project, home }: { project: Project;home:boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, play] = useState(false);
  const motion=useMotionEnabled();
  const preview=useRef(false);
  const [started,start]=useState(false);
  const [unavailable,fail]=useState(false);
  const stopPreview=()=>{
    if(preview.current){ref.current?.pause();preview.current=false}
  };
  useEffect(()=>{
    const video=ref.current!;
    const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)video.pause()});
    observer.observe(video);
    if(!motion)stopPreview();
    return ()=>observer.disconnect()
  },[motion]);
  const toggle=()=>{
    const video=ref.current!;
    if(preview.current||video.paused){
      if(!started){video.currentTime=0;start(true)}
      preview.current=false;
      play(true);
      void video.play().catch(()=>{play(false);fail(true)});
    }else video.pause();
  }
  return (
    <figure onPointerEnter={e=>{
      if(!home||started||!motion||e.pointerType!=="mouse"||Array.from(document.querySelectorAll("video")).some(v=>!v.paused))return;
      const video=ref.current!;
      preview.current=true;
      void video.play().catch(()=>{preview.current=false})
    }} onPointerLeave={stopPreview}>
      <div className="film-screen">
      <video
        ref={ref}
        aria-label={project.name + " silent walkthrough. " + project.screens.join(", ")}
        poster={screen(project.slug)}
        muted
        playsInline
        controls={!home||started}
        preload="none"
        onEnded={()=>{preview.current=false}}
        onPlay={() => {
          play(!preview.current);
          document.querySelectorAll("video").forEach((v) => {
            if (v !== ref.current) v.pause();
          });
        }}
        onPause={() => play(false)}
        src={"/projects/" + project.slug + ".mp4"}
      />
      {home&&!started&&<button className="start-film" aria-label={"Watch "+project.name+" walkthrough"} data-cursor="Play" onClick={toggle}><Play fill="currentColor"/></button>}
      </div>
      <figcaption>
        <button
          data-cursor={playing ? "Pause" : "Play"}
          aria-label={(playing ? "Pause " : "Play ") + project.name + " film"}
          onClick={toggle}
        >
          {playing ? <Pause size={17} /> : <Play size={17} />} {project.name}
        </button>
        <Link href={"/projects/" + project.slug} className="text-link">
          Case study <ArrowUpRight size={16} />
        </Link>
      </figcaption>
      {unavailable?<p role="status">This film couldn’t play. The case study includes the same screens.</p>:<p>{project.screens.join(" · ")}</p>}
    </figure>
  );
}

export function Films({home=false}:{home?:boolean}) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; start: number } | null>(null);
  const move = (dir: number) => {
    const row = track.current!;
    // Measure layout, independent of the poster's entrance transform.
    const [first, second] = row.querySelectorAll("figure");
    const step = second.offsetLeft - first.offsetLeft;
    const end = row.scrollWidth - row.clientWidth;
    if (dir > 0 && row.scrollLeft >= end - 1) row.scrollTo({ left: 0 });
    else if (dir < 0 && row.scrollLeft <= 1) row.scrollTo({ left: end });
    else row.scrollBy({ left: dir * step });
  };
  return (
    <section className="band films">
      <div className="section-top wrap">
        <h2 className={home?"chapter":"title"}>{home?"Product films":"In motion"}</h2>
        <div className="flex gap-2">
          <button className="icon-btn" aria-label="Previous film" onClick={() => move(-1)}>
            <ArrowLeft />
          </button>
          <button className="icon-btn" aria-label="Next film" onClick={() => move(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div
        className="reel"
        tabIndex={0}
        role="region"
        aria-label="Product films"
        ref={track}
        data-cursor="Drag"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || (e.target as Element).closest("video,button,a")) return;
          drag.current = { x: e.clientX, start: e.currentTarget.scrollLeft };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current) e.currentTarget.scrollLeft = drag.current.start + drag.current.x - e.clientX;
        }}
        onLostPointerCapture={() => (drag.current = null)}
      >
        {projects.map((project) => (
          <Clip key={project.slug} project={project} home={home} />
        ))}
      </div>
    </section>
  );
}

export function Walkthrough({ project }: { project: Project }) {
  const [i, select] = useState(0);
  return (
    <figure className="walkthrough">
      <div className={"stage " + project.slug}>
        <Image
          unoptimized
          src={screen(project.slug, i)}
          key={i}
          width={1280}
          height={800}
          alt={project.screens[i]}
          loading="eager"
        />
      </div>
      <figcaption>
        <span aria-live="polite">
          <span className="mono">0{i + 1} / 03</span> {project.screens[i]}
        </span>
        <div className="flex gap-2">
          <button className="icon-btn" aria-label="Previous screen" onClick={() => select((i + 2) % 3)}>
            <ChevronLeft />
          </button>
          <button className="icon-btn" aria-label="Next screen" onClick={() => select((i + 1) % 3)}>
            <ChevronRight />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}

export function Compare() {
  const [value, set] = useState(48);
  return (
    <section className="compare">
      <h2>Trace the difference</h2>
      <p>
        Drag across this 100 × 100 pixel test mark. I ran the PNG through CrushSVG’s line art mode at
        standard quality. Look at the curve on the dot and the angle of the stems.
      </p>
      <div className="compare-art">
        <Image
          unoptimized
          width={100}
          height={100}
          src="/projects/traced.svg"
          alt="Vector trace of the HI monogram"
        />
        <Image
          unoptimized
          width={100}
          height={100}
          src="/projects/source.png"
          style={{ clipPath: "inset(0 " + (100 - value) + "% 0 0)" }}
          alt="Original low-resolution PNG"
        />
        <span style={{ left: value + "%" }} />
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          aria-label="Raster percentage"
          onChange={(e) => set(+e.target.value)}
        />
        <div className="mono">Raster</div>
        <div className="mono">Vector</div>
      </div>
      <a className="text-link" href="/projects/traced.svg" download>
        Download the SVG <ArrowUpRight size={17} />
      </a>
    </section>
  );
}

const layers = [
  ["React board", "A player opens a daily puzzle in the browser."],
  ["NestJS API", "The game module handles requests for a challenge and the player’s session."],
  ["Mongoose models", "Challenge, progress and completion each have a schema."],
  ["MongoDB", "The database stores the records behind the game."],
];
export function PuzzleDiagram() {
  const [i, select] = useState(0);
  return (
    <section className="puzzle-diagram">
      <h2>Follow a daily puzzle</h2>
      <div>
        {layers.map(([name], j) => (
          <button key={name} aria-pressed={i === j} onClick={() => select(j)}>
            {name}
            {j < 3 && <ArrowRight />}
          </button>
        ))}
      </div>
      <p key={i} aria-live="polite">
        {layers[i][1]}
      </p>
    </section>
  );
}
