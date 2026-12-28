"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { Mark } from "./Identity";
import { useMotionEnabled } from "./Motion";
import { ScrollStage } from "./ScrollStage";

const words = "Writing code and trading markets have taught me the same lesson. Test the idea. Define the risk. Let evidence guide the next move.".split(" ");

export function Manifesto(){
  const root=useRef<HTMLElement>(null);
  const progress=useRef(0);
  const render=useRef<((value:number)=>void) | null>(null);
  const motion=useMotionEnabled();
  useEffect(()=>{
    if(!motion||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
    const section=root.current!;
    const host=section.querySelector<HTMLElement>(".sculpture")!;
    let disposed=false;
    let release:(()=>void)|undefined,update:((v:number)=>void)|undefined,disposeArt:(()=>void)|undefined;
    async function start(){
      const {gsap}=await import("gsap");
      if(disposed)return;
      const context=gsap.context(()=>{
        const timeline=gsap.timeline({paused:true});
        timeline.fromTo(".words span",{color:"#939393"},{color:(i:number)=>i===11||i===14||i===18?"#c8ff00":"#ffffff",stagger:.06,duration:.2,ease:"none"})
          .fromTo(".bearing",{rotate:-35,scale:.85},{rotate:68,scale:1.04,ease:"none",duration:1.5},0);
        render.current=value=>{timeline.progress(value);update?.(value)};
        render.current(progress.current);
      },section);
      release=()=>context.revert();
      if((navigator.hardwareConcurrency||4)<4 || !window.WebGL2RenderingContext ||
        !HTMLCanvasElement.prototype.transferControlToOffscreen)return;
      const artModule=await import("./sculpture").catch(()=>null);
      if(disposed || !artModule)return;
      const art=artModule.buildSculpture(host);
      if(!art)return;
      disposeArt=art.dispose;update=art.draw;update(progress.current);
    }
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting||!entry.intersectionRect.height)return;
      observer.disconnect();
      if(disposed)return;
      void start();
    },{rootMargin:"0px 0px -12% 0px",threshold:.01});
    const intro=document.querySelector(".intro[open]");
    const watch=()=>observer.observe(section);
    if(intro)intro.addEventListener("close",watch,{once:true});
    else watch();
    return ()=>{
      disposed=true;
      render.current=null;
      intro?.removeEventListener("close",watch);
      observer.disconnect();release?.();disposeArt?.();
    }
  },[motion]);
  return <section className="manifesto" id="principles" ref={root}>
    <ScrollStage steps={3} onProgress={value => {
      progress.current = value;
      render.current?.(value);
    }}>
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
          <circle cx="220" cy="16" r="4" fill="var(--acid)"/>
          <path d="M202 16h36 M220 0v34 M14 215v10 M426 215v10 M216 424h8" strokeWidth="2" />
        </svg>
        <div className="sculpture"><Mark/></div>
      </div>
    </div>
    </ScrollStage>
  </section>
}
