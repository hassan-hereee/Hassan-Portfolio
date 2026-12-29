"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { projects, screen, type Project } from "@/data/projects";
import { useMotionEnabled } from "./Motion";
import { Compare, PuzzleDiagram, Walkthrough } from "./Projects";
import { useScrollIndex } from "./scroll-index";
import { ParticleType } from "./ParticleType";
import { useProjectSelection } from "./ProjectSelection";

export function ProjectPreview({ project, compact = false }: { project: Project; compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [demo, show] = useState<Project | null>(null);
  return (
    <>
      <button className={compact ? "feature-preview" : "demo-open"} aria-haspopup="dialog"
        aria-label={`Preview ${project.name}`} onClick={() => {
        show(project);
        dialog.current?.showModal();
      }}>
        {!compact && `Preview ${project.name}`} <Maximize2 size={compact ? 17 : 16} />
      </button>
      <dialog
        ref={dialog}
        className={`project-preview ${demo?.slug ?? project.slug}`}
        aria-label={`${demo?.name ?? project.name} preview`}
        data-lenis-prevent
        onClose={() => show(null)}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      >
        <div className="preview-body">
          <div className="preview-head">
            <h2>{demo?.name ?? project.name}</h2>
            <form method="dialog">
              <button className="icon-btn" type="submit" aria-label="Close preview"><X /></button>
            </form>
          </div>
          {demo && (
            <>
              {demo.slug === "puzzroo" ? (
                <div className="preview-puzzle">
                  <Image unoptimized width={1280} height={800} src={screen(demo.slug, 1)} alt={demo.screens[1]} />
                  <PuzzleDiagram />
                </div>
              ) : demo.slug === "crushsvg" ? <Compare /> : <Walkthrough project={demo} preview />}
              <div className="preview-links">
                <span>{demo.category}</span>
                <Link href={`/projects/${demo.slug}`} className="text-link" onNavigate={() => dialog.current?.close()}>
                  View case study <ArrowUpRight size={18} />
                </Link>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}

export function Work({ placement = "home" }: { placement?: "home" | "projects" | "development" }){
  const home = placement === "home";
  const preview = home ? "work preview" : "project preview";
  const {index,choose}=useProjectSelection();
  const follow=useCallback((i:number)=>choose(i,"scroll"),[choose]);
  const [direction,turn]=useState(1);
  const motion=useMotionEnabled();
  const project=projects[index];
  const swipe=useRef({x:0,y:0});
  const blockClick=useRef(false);
  const rows=useRef<HTMLDivElement>(null);
  // Scroll walks the active row so the sticky stage cycles hands-free.
  const pick=useScrollIndex(rows, projects.length, follow, "top 70%", "bottom 55%", i=>choose(i,home?"work":"gallery"));
  const change=(next:number,dir=next-index)=>{
    if(next===index)return;
    turn(Math.sign(dir));
    pick((next+projects.length)%projects.length)
  };
  return <section className="project-index work" id="work" aria-label="Selected work">
    <div className="wrap">
      {placement !== "projects" && <div className="work-title">
          <h2 className={home ? "chapter" : "title"}><ParticleType>Selected work</ParticleType></h2>
        <Link className="text-link" href="/projects">All projects <ArrowUpRight size={20}/></Link>
      </div>}
      <div className="showcase">
        <div>
          <Link href={"/projects/"+project.slug} className={"stage "+project.slug} data-cursor="Case study" aria-label={"Open "+project.name+" case study"}
            onNavigate={()=>choose(index,"gallery")}
            onPointerMove={e=>{
              if(!motion||e.pointerType!=="mouse")return;
              const el=e.currentTarget,box=el.getBoundingClientRect();
              el.style.setProperty("--tilt",((e.clientX-box.left)/box.width-.5)*16+"deg");
              el.style.setProperty("--pitch",(.5-(e.clientY-box.top)/box.height)*14+"deg");
            }}
            onPointerLeave={e=>{e.currentTarget.style.removeProperty("--tilt");e.currentTarget.style.removeProperty("--pitch")}}
            onTouchStart={e=>{
              swipe.current={x:e.touches[0].clientX,y:e.touches[0].clientY};
              blockClick.current=false;
            }}
            onTouchEnd={e=>{
              const dist=swipe.current.x-e.changedTouches[0].clientX;
              const dy=swipe.current.y-e.changedTouches[0].clientY;
              if(Math.abs(dist)>50 && Math.abs(dist)>Math.abs(dy)){
                blockClick.current=true;
                change(index+Math.sign(dist),dist);
              }
            }}
            onClick={e=>{if(blockClick.current&&e.detail){e.preventDefault();blockClick.current=false}}}>
            <span className="work-shadow" aria-hidden="true">{project.name}</span>
            <div className="stacked-shots" key={project.slug} data-direction={direction}>
              <div className="work-screen">
                <span aria-hidden="true"><i/><i/><i/></span>
                <Image width={1280} height={800} src={screen(project.slug)} alt={project.screens[0]} unoptimized/>
              </div>
              <div className="work-detail">
                <Image width={1280} height={800} src={screen(project.slug,1)} alt={project.screens[1]} unoptimized/>
              </div>
            </div>
          </Link>
          <div className="work-controls">
            <div className="flex gap-2">
              <button className="icon-btn" onClick={()=>change(index-1,-1)} aria-label={"Previous "+preview}><ArrowLeft/></button>
              <button className="icon-btn" onClick={()=>change(index+1,1)} aria-label={"Next "+preview}><ArrowRight/></button>
            </div>
            <ProjectPreview project={project}/>
          </div>
        </div>
        <div>
          <div className="project-rows" ref={rows}>
            {projects.map((p,i)=><Link key={p.slug} href={"/projects/"+p.slug} className={index===i?"chosen":""} data-cursor="Case study"
                onPointerMove={e=>{if(e.pointerType==="mouse")change(i)}} onFocus={()=>change(i)}
                onNavigate={()=>choose(i,"gallery")}>
              <span className="mono">0{i+1}</span>
              <span>{p.name}<small>{p.category}</small></span>
              <ArrowDownRight/>
            </Link>)}
          </div>
          <p aria-live="polite" className="work-description"><span key={project.slug}>{project.description}</span></p>
          <div className="work-source">
            <span>{project.tech.slice(0, 3).join(" / ")}</span>
            {project.url?<a className="text-link" href={project.url} target="_blank" rel="noopener noreferrer">Visit {project.name}{project.slug==="puzzroo"?" beta":""} <ArrowUpRight size={18}/></a>:
            <Link className="text-link" href={"/projects/"+project.slug}>View case study <ArrowUpRight size={18}/></Link>}
          </div>
        </div>
      </div>
    </div>
  </section>
}
