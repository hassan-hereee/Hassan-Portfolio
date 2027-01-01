"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useRef, useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Play,
  Pause,
  ZoomIn,
} from "lucide-react";
import { projects, screen, type Project } from "@/data/projects";
import { useMotionEnabled } from "./Motion";
import { ScrollStage } from "./ScrollStage";
import { ParticleType } from "./ParticleType";

function Clip({ project }: { project: Project }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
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
    // Server HTML keeps playback available without scripts. Once interactive,
    // the site's own controls cover seeking and fullscreen with the same cursor.
    video.controls = false;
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
      if(started||!motion||e.pointerType!=="mouse"||Array.from(document.querySelectorAll("video")).some(v=>!v.paused))return;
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
        controls
        {...{ loading: "lazy" }}
        preload="none"
        onLoadedMetadata={e => setDuration(e.currentTarget.duration)}
        onTimeUpdate={e => { if (started) setTime(e.currentTarget.currentTime); }}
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
      <button className="start-film" aria-label={`${playing ? "Pause" : "Watch"} ${project.name} walkthrough`}
        data-playing={playing} data-cursor={playing ? "Pause" : "Play"} onClick={toggle}>
        {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </button>
      {started && duration > 0 && (
        <div className="film-tools">
          <span>{time.toFixed(1)}s</span>
          <input type="range" min={0} max={duration} step={.1} value={time}
            aria-label={`Seek ${project.name}`} aria-valuetext={`${time.toFixed(1)} of ${duration.toFixed(1)} seconds`}
            onChange={e => {
              ref.current!.currentTime = e.currentTarget.valueAsNumber;
              setTime(e.currentTarget.valueAsNumber);
            }} />
          <button type="button" aria-label="Toggle fullscreen"
            ref={node => { if (node) node.hidden = !document.fullscreenEnabled; }}
            onClick={e => {
              const screen = e.currentTarget.closest(".film-screen")!;
              const change = document.fullscreenElement ? document.exitFullscreen() : screen.requestFullscreen();
              void change.catch(() => ref.current?.focus());
            }}>
            <Maximize size={18} /><Minimize size={18} />
          </button>
        </div>
      )}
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
      <ScrollStage steps={projects.length} onStep={index => {
        const row = track.current!;
        row.scrollTo({ left: (row.scrollWidth - row.clientWidth) * index / (projects.length - 1) });
      }}>
      <div className="section-top wrap">
        <h2 className={home?"chapter":"title"}><ParticleType>{home?"Product films":"In motion"}</ParticleType></h2>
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
            if (e.pointerType !== "mouse" || (e.target as Element).closest("video,button,a,input")) return;
          drag.current = { x: e.clientX, start: e.currentTarget.scrollLeft };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current) e.currentTarget.scrollLeft = drag.current.start + drag.current.x - e.clientX;
        }}
        onLostPointerCapture={() => (drag.current = null)}
      >
        {projects.map((project) => (
          <Clip key={project.slug} project={project} />
        ))}
      </div>
      </ScrollStage>
    </section>
  );
}

export function Walkthrough({ project, preview = false }: { project: Project; preview?: boolean }) {
  const [i, select] = useState(0);
  const start = useRef<[number, number] | null>(null);
  const change = (direction: number) => select(current =>
    (current + direction + project.screens.length) % project.screens.length,
  );
  const screens = (
    <figure className="walkthrough" onKeyDown={event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      change(event.key === "ArrowLeft" ? -1 : 1);
    }}>
      <div className={"stage " + project.slug}
        onTouchStart={event => {
          const finger = event.touches[0];
          start.current = event.touches.length === 1 ? [finger.clientX, finger.clientY] : null;
        }}
        onTouchEnd={event => {
          if (!start.current) return;
          const [x, y] = start.current;
          start.current = null;
          const finger = event.changedTouches[0];
          const delta = x - finger.clientX;
          if (Math.abs(delta) > Math.max(52, Math.abs(y - finger.clientY))) change(Math.sign(delta));
        }}>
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
          <span className="mono">0{i + 1} / 0{project.screens.length}</span> {project.screens[i]}
        </span>
        <div className="flex gap-2">
          <button className="icon-btn" aria-label="Previous screen" onClick={() => change(-1)}>
            <ChevronLeft />
          </button>
          <button className="icon-btn" aria-label="Next screen" onClick={() => change(1)}>
            <ChevronRight />
          </button>
        </div>
      </figcaption>
    </figure>
  );
  return preview ? screens : <ScrollStage steps={project.screens.length} onStep={select}>{screens}</ScrollStage>;
}

export function Compare() {
  const [value, set] = useState(48);
  const [zoom, magnify] = useState(false);
  // A native slider can move before React attaches its change handler.
  const syncSplit = useCallback((input: HTMLInputElement | null) => {
    if (input) set(input.valueAsNumber);
  }, []);
  const clipPath = `inset(0 ${100 - value}% 0 0)`;
  return (
    <section className="compare">
      <h2>Trace the difference</h2>
      <p>
        I traced this 100 × 100 PNG in CrushSVG’s line art mode at standard quality.
        Drag across the mark or magnify the dot to compare the two edges.
      </p>
      <div className="compare-art" data-zoom={zoom}>
        <Image
          unoptimized
          width={100}
          height={100}
          src="/projects/traced.svg"
          alt="Vector trace of the HI monogram"
        />
        <div className="raster-mask" style={zoom ? { clipPath } : undefined}>
          <Image unoptimized width={100} height={100} src="/projects/source.png"
            style={zoom ? undefined : { clipPath }} alt="Original low-resolution PNG" />
        </div>
        <span style={{ left: value + "%" }} />
        <input
          ref={syncSplit}
          type="range"
          min="0"
          max="100"
          value={value}
          aria-label="Raster percentage"
          aria-valuetext={`${value}% raster, ${100 - value}% vector`}
          onChange={(e) => set(+e.target.value)}
        />
        <div className="mono">Raster</div>
        <div className="mono">Vector</div>
      </div>
      <div className="compare-tools">
        <button className="magnify" aria-pressed={zoom} onClick={() => magnify(current => !current)}>
          <ZoomIn size={18} /> Magnify 4×
        </button>
        <a className="text-link" href="/projects/traced.svg" download>
          Download the SVG <ArrowUpRight size={17} />
        </a>
      </div>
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
