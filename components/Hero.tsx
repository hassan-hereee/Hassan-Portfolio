"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { projects, screen } from "@/data/projects";
import { Waves } from "./Waves";
import { useMotionEnabled } from "./Motion";
import { World } from "./Identity";
import { ProjectPreview } from "./Work";
import { useProjectSelection } from "./ProjectSelection";
import { replayIntro } from "./IntroScript";

function LocalTime(){
  const [time,setTime]=useState("");
  const motion=useMotionEnabled();
  useEffect(()=>{
    const format=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Karachi",hour:"2-digit",minute:"2-digit",second:motion?"2-digit":undefined});
    const tick=()=>setTime(format.format(new Date()));
    tick();
    const timer=setInterval(tick,motion?1000:30000);
    return ()=>clearInterval(timer)
  },[motion]);
  return <div className="location mono">
    <World /> Lahore, Pakistan <span/> <time>{time||"UTC +05:00"}</time>
    <button type="button" className="replay-intro" aria-label="Replay intro" title="Replay intro" onClick={replayIntro}>
      <RotateCcw size={15} />
    </button>
  </div>
}

function Featured(){
  const {index,source,choose}=useProjectSelection();
  const [dir,change]=useState(1);
  const current=projects[index];
  const aside=useRef<HTMLElement>(null);
  const motion=useMotionEnabled();
  const auto=motion && source==="initial";
  const move=(amount:number)=>{change(amount);choose(index+amount,"featured")};
  // The progress line is the clock. Pausing it also holds the current link.
  useEffect(()=>{
    if(!auto)return;
    const node=aside.current!;
    const io=new IntersectionObserver(([entry])=>node.classList.toggle("cycling",entry.isIntersecting));
    io.observe(node);
    return ()=>{io.disconnect();node.classList.remove("cycling")};
  },[auto]);
  return <aside ref={aside} className="feature" aria-label="Featured projects">
    <div className="feature-top"><span className="mono">Featured project</span>
    <div className="feature-controls">
      <span className="counter mono">0{index+1} <i>/</i> 0{projects.length}</span>
      <button aria-label="Previous featured project" onClick={()=>move(-1)}><ArrowLeft/></button>
      <button aria-label="Next featured project" onClick={()=>move(1)}><ArrowRight/></button>
    </div>
    {auto && <span key={index} className="feature-progress" aria-hidden="true"
      onAnimationEnd={()=>{change(1);choose(index+1,"initial")}}/>}
    </div>
    <div className="feature-body">
    <Link href={"/projects/"+current.slug} data-cursor="Open" className="feature-link"
      onNavigate={()=>choose(index,"featured")}>
      <div className="feature-img"><Image key={current.slug} src={screen(current.slug)} width={1280} height={800} alt="" className={dir===1?"next":"prev"} unoptimized/></div>
      <div className="feature-copy" aria-live={auto?"off":"polite"} aria-atomic="true">
        <div key={index}><strong>{current.name} <ArrowUpRight size={15}/></strong><span>{current.category}</span></div>
      </div>
    </Link>
    <ProjectPreview project={current} compact />
    </div>
  </aside>
}

function Lettering(){
  return (
    <h1 aria-label="Hassan Irfan">
      {["Hassan","Irfan"].map(word => (
        <span key={word} className="name-line" aria-hidden="true">
          <span>{[...word].map((letter, i) => <b key={i}>{letter}</b>)}</span>
        </span>
      ))}
    </h1>
  );
}

export function Hero() {
  const hero = useRef<HTMLElement>(null);
  const motion=useMotionEnabled();
  useEffect(()=>{
    if(!motion || matchMedia("(prefers-reduced-motion:reduce)").matches)return;
    const section=hero.current!;
    const chars=Array.from(section.querySelectorAll<HTMLElement>("h1 b"));
    const scene=section.querySelector<HTMLElement>(".hero-art")!;
    let frame=0, x=-1000,y=-1000, dx=0,dy=0,zoom=0;
    let movePending=false;
    function paint(){
      frame=0;
      const bounds=section.getBoundingClientRect();
      if(bounds.bottom<0||bounds.top>innerHeight)return;
      const progress=Math.max(0,Math.min(1,-bounds.top/bounds.height));
      if(movePending){
        const rectangles=chars.map(el=>el.getBoundingClientRect());
        dx=x<0?0:x/bounds.width-.5;
        dy=y<0?0:(y-bounds.top)/bounds.height-.5;
        scene.style.setProperty("--dx",String(dx));
        scene.style.setProperty("--dy",String(dy));
        chars.forEach((el,i)=>{
          const r=rectangles[i];
          const d=Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2);
          const a=Math.max(0,1-d/Math.max(145,r.height*.92));
          el.style.transform=a?"translateY("+(-15*a)+"px) scaleY("+(1+.074*a)+")":"";
        });
        movePending=false;
      }
      if(zoom!==progress){
        zoom=progress;
        section.style.setProperty("--progress",String(progress));
      }
    }
    const refresh=()=>{if(!frame)frame=requestAnimationFrame(paint)};
    function move(e:PointerEvent){
      if(e.pointerType!=="mouse")return;
      x=e.clientX;y=e.clientY;movePending=true;refresh();
    }
    const reset=()=>{x=y=-1000;movePending=true;refresh()};
    section.addEventListener("pointermove",move);
    section.addEventListener("pointerleave",reset);
    window.addEventListener("scroll",refresh,{passive:true});
    refresh();
    return ()=>{cancelAnimationFrame(frame);section.removeEventListener("pointermove",move);section.removeEventListener("pointerleave",reset);window.removeEventListener("scroll",refresh);
      scene.style.removeProperty("--dx");scene.style.removeProperty("--dy");section.style.removeProperty("--progress");chars.forEach(el=>el.style.removeProperty("transform"));
    }
  },[motion]);

  return <section className="hero" ref={hero}>
    <div className="hero-art">
      <div className="aura" aria-hidden="true"/>
      <Waves/>
      <Lettering/>
      <div className="portrait" aria-hidden="true">
        <div className="person">
          <Image src="/images/hassan-cutout.webp" width={2304} height={1840} unoptimized alt="" fetchPriority="high" loading="eager"/>
        </div>
      </div>
    </div>
    <div className="hero-content">
      <div className="hero-copy">
        <LocalTime/>
        <p className="role">Full Stack Developer<br/><em>&amp;</em> Trader</p>
        <div className="actions">
          <Link className="cta" href="/projects">View projects <ArrowUpRight size={18}/></Link>
          <Link className="text-link" href="/trading">Trading playbook <ArrowUpRight size={17}/></Link>
        </div>
      </div>
      <a className="scroll-hint mono" href="#principles"><span><ArrowDown size={19}/></span> Scroll to explore</a>
      <Featured/>
    </div>
  </section>
}
