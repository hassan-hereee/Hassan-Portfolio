"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { Mark } from "./Identity";
import { useMotionEnabled } from "./Motion";

const words = "Writing code and trading markets have taught me the same lesson. Test the idea. Define the risk. Let evidence guide the next move.".split(" ");

export function Manifesto(){
  const root=useRef<HTMLElement>(null);
  const motion=useMotionEnabled();
  useEffect(()=>{
    if(!motion||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
    const section=root.current!;
    const host=section.querySelector<HTMLElement>(".sculpture")!;
    let disposed=false, progress=0;
    let release:(()=>void)|undefined,update:((v:number)=>void)|undefined,disposeArt:(()=>void)|undefined;
    const observer=new IntersectionObserver(async ([entry])=>{
      if(!entry.isIntersecting)return;
      observer.disconnect();
      const [{gsap},{ScrollTrigger}]=await Promise.all([import("gsap"),import("gsap/ScrollTrigger")]);
      if(disposed)return;
      gsap.registerPlugin(ScrollTrigger);
      const context=gsap.context(()=>{
        const timeline=gsap.timeline({scrollTrigger:{
          trigger:section,start:"top 78%",end:"bottom 52%",scrub:.3,
          onUpdate: s=>{progress=s.progress;update?.(progress)}
        }});
        timeline.fromTo(".words span",{color:"#868485"},{color:(i:number)=>i===13||i===16||i===18?"#e8ad73":"#f5f2ec",stagger:.06,duration:.2,ease:"none"})
          .fromTo(".bearing",{rotate:-35,scale:.85},{rotate:68,scale:1.04,ease:"none",duration:1.5},0)
          .fromTo(".reading-line i",{scaleX:0},{scaleX:1,ease:"none",duration:1.5},0);
      },section);
      release=()=>context.revert();
      if(innerWidth<768 || (navigator.hardwareConcurrency||4)<4 || !document.createElement("canvas").getContext("webgl2"))return;
      const {buildSculpture}=await import("./sculpture");
      if(disposed)return;
      const art=buildSculpture(host);
      disposeArt=art.dispose;update=art.draw;update(progress);
    },{rootMargin:"60px"});
    observer.observe(section);
    return ()=>{disposed=true;observer.disconnect();release?.();disposeArt?.()}
  },[motion]);
  return <section className="manifesto" id="principles" ref={root}>
    <div className="wrap credo">
      <div className="thought">
        <h2 className="words">{words.map((w,i)=><span key={i}>{w} </span>)}</h2>
        <Link href="/about" className="text-link">More about me <ArrowUpRight size={18}/></Link>
      </div>
      <div className="instrument" aria-hidden="true">
        <svg viewBox="0 0 440 440" className="bearing" fill="none" stroke="currentColor">
          <circle cx="220" cy="220" r="204" opacity=".36"/>
          <circle cx="220" cy="220" r="190" strokeWidth="6" strokeDasharray="1 9" opacity=".65"/>
          <circle cx="220" cy="220" r="169" opacity=".24"/>
          <circle cx="220" cy="16" r="4" fill="var(--copper)"/>
          <path d="M202 16h36 M220 0v34 M14 215v10 M426 215v10 M216 424h8" strokeWidth="2" />
        </svg>
        <div className="sculpture"><Mark/></div>
      </div>
    </div>
    <div className="reading-line"><i/></div>
  </section>
}
