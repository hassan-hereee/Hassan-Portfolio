"use client";

import { useEffect, useRef } from "react";
import { useMotionEnabled } from "./Motion";

// A field of projected strands. Each depth slice follows the same rolling surface,
// so turns in the surface collect points into brighter crests.
export function Waves({ closing=false }:{closing?:boolean}){
  const ref=useRef<HTMLCanvasElement>(null);
  const motion=useMotionEnabled();
  useEffect(()=>{
    const canvas=ref.current!;
    const host=canvas.parentElement!;
    const ctx=canvas.getContext("2d",{alpha:true});
    if(!ctx)return;
    const {sin,cos,exp,PI}=Math;
    let width=0,height=0,frame=0,last=0,elapsed=0,active=false;
    let mx=.5,my=.5,xTarget=.5,yTarget=.5;
    let fps=36,columns=0;
    let seed=328;
    const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
    const dust=Array.from({length:260},()=>({
      x:random(),y:random(),phase:random()*PI*2,z:random()**3,drift:random()*.03+.007,
    }));
    // Reuse a small radial falloff sprite for sparks instead of per-dot shadows.
    const lamp=document.createElement("canvas");
    lamp.width=lamp.height=40;
    const glow=lamp.getContext("2d")!;
    const fade=glow.createRadialGradient(20,20,0,20,20,20);
    fade.addColorStop(0,"#eaff7a");fade.addColorStop(.16,"#c8ff00aa");fade.addColorStop(.5,"#c8ff002e");fade.addColorStop(1,"#c8ff0000");
    glow.fillStyle=fade;glow.fillRect(0,0,40,40);

    function paint(now:number){
      frame=0;
      if(!active||document.hidden||!width)return;
      if(motion)frame=requestAnimationFrame(paint);
      if(last&&now-last<1000/fps-2&&motion)return;
      const dt=last?Math.min(70,now-last):16;
      last=now;
      elapsed+=motion?dt*.00047:0;
      mx+=(xTarget-mx)*.09;my+=(yTarget-my)*.09;
      const t=elapsed+(closing?2:0);
      const g=ctx!;
      const small=width<780;
      g.clearRect(0,0,width,height);
      g.globalCompositeOperation="lighter";
      g.fillStyle="#c8ff00";
      for(const p of dust){
        const z=p.z;
        const x=p.x*width+16*sin(t*p.drift*19+p.phase)+z*(mx-.5)*-48;
        const y=((p.y+2-t*p.drift*.25%1)%1)*height+z*(my-.5)*-34;
        const size=.55+z*1.6;
        g.globalAlpha=(.34+.23*sin(t*2+p.phase))*(z+.16);
        g.fillRect(x,y,size,size);
        if(z>.52)g.drawImage(lamp,x-6,y-6,13,13);
      }
      const rows=small?44:64;
      const lift=(my-.5)*.36;
      
      const dot=Math.max(.9,Math.min(1.5,width/1120));
      const amplitude=small?.155:.177;
      for(let i=0;i<rows;i++){
        const v=i/(rows-1);
        const edge=Math.pow(Math.abs(v-.5)*2,3);
        const phase=t*.85+v*2.9;
        const alpha=(.17+.22*edge+.065*sin(t+v*16))*(closing?.65:1);
        g.fillStyle=i%5===0?"#eaff7a":"#c8ff00";
        g.globalAlpha=alpha;
        const stroke=i%6===0;
        if(stroke){g.beginPath();g.lineWidth=i%18===0?1:.6}
        for(let j=0;j<=columns;j++){
          const u=(j+.5*sin(i*53)+.32*sin(t*1.5))/(columns-1);
          const d=u-mx;
          const liftHere=lift*exp(-d*d*31);
          const roll=sin(u*10.6+phase);
          const fold=cos(u*15.3-3*v-t*.62);
          const swell=sin(u*5.2+v*1.35+t*.42);
          const ridge=(roll*.52+fold*.24+swell*.24+(v-.5)*.82);
          const x=u*width;
          const y=(.57+amplitude*ridge+liftHere*.45+sin(t+13*u+v*5)*.023)*height;
          const size=dot*(.62+v*.5+.24*sin(i*3+j*1.6));
          g.fillRect(x,y,size,size);
          if(stroke)g.lineTo(x,y);
        }
        if(stroke){
          g.strokeStyle="#9fd400";g.globalAlpha=alpha*.7;g.stroke();
          const k=(t*.08+v*4.618)%1;
          const driftY=(.57+amplitude*(sin(k*10.6+phase)*.52+cos(k*15.3-3*v-t*.62)*.24+sin(k*5.2+v*1.35+t*.42)*.24+(v-.5)*.82)+lift*exp(-((k-mx)**2)*31)*.45+sin(t+13*k+v*5)*.023)*height;
          g.globalAlpha=.85;g.drawImage(lamp,k*width-10,driftY-10,20,20);
        }
      }
      g.globalAlpha=1;
      g.globalCompositeOperation="source-over";
    }
    const schedule=()=>{if(!frame&&active&&!document.hidden)frame=requestAnimationFrame(paint)};
    const pause=()=>{cancelAnimationFrame(frame);frame=0;last=0};
    function size(){
      width=canvas.clientWidth;height=canvas.clientHeight;
      const dpr=Math.min(window.devicePixelRatio,1.5);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx!.setTransform(dpr,0,0,dpr,0,0);
      fps=width<780||closing?24:36;
      columns=Math.min(440,Math.ceil(width/(width<780?3:4.4)));
      pause();schedule();
    }
    const io=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;if(active)schedule();else pause()});
    const ro=new ResizeObserver(size);
    const visibility=()=>{if(document.hidden)pause();else schedule()};
    function move(e:PointerEvent){
      if(e.pointerType!=="mouse")return;
      const rect=canvas.getBoundingClientRect();
      xTarget=(e.clientX-rect.left)/width;yTarget=(e.clientY-rect.top)/height;
    }
    const leave=()=>{xTarget=yTarget=.5};
    if(motion){host.addEventListener("pointermove",move);host.addEventListener("pointerleave",leave)}
    document.addEventListener("visibilitychange",visibility);
    io.observe(canvas);ro.observe(canvas);size();
    return ()=>{pause();io.disconnect();ro.disconnect();document.removeEventListener("visibilitychange",visibility);
      host.removeEventListener("pointermove",move);host.removeEventListener("pointerleave",leave)}
  },[motion,closing]);
  return <canvas className="waves" ref={ref} aria-hidden="true"/>;
}
