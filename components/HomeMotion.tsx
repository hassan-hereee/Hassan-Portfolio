"use client";

import { useEffect } from "react";
import { useMotionEnabled } from "./Motion";

// Keep text rendered on the server. Add entrances only as a section enters the viewport.
export function HomeMotion(){
  const motion=useMotionEnabled();
  useEffect(()=>{
    if(!motion||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const nodes=document.querySelectorAll(".folio section:not(.hero,.manifesto),.folio .stack, .folio .reel, footer");
    const io=new IntersectionObserver((entries)=>{
      for(const entry of entries){
        if(entry.isIntersecting)entry.target.classList.add("in-view");
        else if(entry.boundingClientRect.top>0)entry.target.classList.remove("in-view")
      }
    },{rootMargin:"0px 0px -9% 0px"});
    nodes.forEach(el=>io.observe(el));
    return ()=>{io.disconnect();nodes.forEach(el=>el.classList.remove("in-view"))}
  },[motion]);
  return null
}
