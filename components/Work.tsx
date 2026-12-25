"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import { projects,screen } from "@/data/projects";
import { useMotionEnabled } from "./Motion";
import { useScrollIndex } from "./scroll-index";

export function Work(){
  const [index,select]=useState(0);
  const [direction,turn]=useState(1);
  const motion=useMotionEnabled();
  const project=projects[index];
  const swipe=useRef(0);
  const blockClick=useRef(false);
  const rows=useRef<HTMLDivElement>(null);
  // Scroll walks the active row so the sticky stage cycles hands-free.
  useScrollIndex(rows, projects.length, select, "top 70%", "bottom 55%");
  const change=(next:number,dir=next-index)=>{
    if(next===index)return;
    turn(Math.sign(dir));
    select((next+projects.length)%projects.length)
  };
  return <section className="project-index work" id="work" aria-label="Selected work">
    <div className="wrap">
      <div className="work-title">
        <h2 className="chapter">Selected work</h2>
        <Link className="text-link" href="/projects">All projects <ArrowUpRight size={20}/></Link>
      </div>
      <div className="showcase">
        <div>
          <Link href={"/projects/"+project.slug} className={"stage "+project.slug} data-cursor="Case study" aria-label={"Open "+project.name+" case study"}
            onPointerMove={e=>{
              if(!motion||e.pointerType!=="mouse")return;
              const el=e.currentTarget,box=el.getBoundingClientRect();
              el.style.setProperty("--tilt",((e.clientX-box.left)/box.width-.5)*16+"deg");
              el.style.setProperty("--pitch",(.5-(e.clientY-box.top)/box.height)*14+"deg");
            }}
            onPointerLeave={e=>{e.currentTarget.style.removeProperty("--tilt");e.currentTarget.style.removeProperty("--pitch")}}
            onTouchStart={e=>{swipe.current=e.touches[0].clientX;blockClick.current=false}}
            onTouchEnd={e=>{
              const dist=swipe.current-e.changedTouches[0].clientX;
              if(Math.abs(dist)>50){blockClick.current=true;change(index+Math.sign(dist),dist)}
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
              <button className="icon-btn" onClick={()=>change(index-1,-1)} aria-label="Previous work preview"><ArrowLeft/></button>
              <button className="icon-btn" onClick={()=>change(index+1,1)} aria-label="Next work preview"><ArrowRight/></button>
            </div>
            {project.url?<a className="text-link" href={project.url} target="_blank" rel="noopener noreferrer">Visit {project.name}{project.slug==="puzzroo"?" beta":""} <ArrowUpRight size={18}/></a>:
            <Link className="text-link" href={"/projects/"+project.slug}>Try the comparison <ArrowUpRight size={18}/></Link>}
          </div>
        </div>
        <div>
          <div className="project-rows" ref={rows}>
            {projects.map((p,i)=><Link key={p.slug} href={"/projects/"+p.slug} className={index===i?"chosen":""} data-cursor="Case study"
            onPointerEnter={e=>{if(e.pointerType==="mouse")change(i)}} onFocus={()=>change(i)}>
              <span className="mono">0{i+1}</span>
              <span>{p.name}<small>{p.category}</small></span>
              <ArrowDownRight/>
            </Link>)}
          </div>
          <p aria-live="polite" className="work-description"><span key={project.slug}>{project.description}</span></p>
        </div>
      </div>
    </div>
  </section>
}
