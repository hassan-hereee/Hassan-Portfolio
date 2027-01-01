"use client";

import { useEffect, useRef } from "react";
import { useMotionEnabled } from "./Motion";

const rings = 36;
const points = 80;
const {sin,cos,PI,abs}=Math;
const tau=PI*2;
const highs=[.45,.15,.31,.1,-.24,.02,-.03,-.35,-.61];
// All 36 contours share the same sample angles. Cache their static geometry.
const circle=Array.from({length:points},(_,n)=>{
  const a=n/points*tau, c=cos(a), s=sin(a);
  const edge=Math.max(abs(c),abs(s));
  return {
    a, c, s, edge, c2:cos(2*a), s2:sin(2*a),
    shieldX:Math.sign(s)*Math.pow(abs(s),.66)*(.69+.19*c),
    shieldY:-c*.89-.22*(1-c**4)+.21*s*s,
    knotX:.34*(s+2*sin(2*a)), knotY:.34*(c-2*cos(2*a)), knotZ:-.36*sin(3*a),
  };
});

// Each shape has the same number of closed contours. Morph corresponding
// vertices in model space, then project the result with a moving camera.
function vertex(out:Float64Array,mode:number, ring:number, n:number, t:number){
  const p=circle[n];
  const f=ring/(rings-1);
  if(mode===0){
    // Four floating square plates with illuminated edges.
    const corner=(.56+.16*(ring%9)/8)/p.edge;
    const phase=Math.floor(ring/9);
    out[0]=corner*p.c;
    out[1]=(phase-1.5)*.39+.042*sin(t*2+phase)+(ring%9)*.009;
    out[2]=corner*p.s;
  }else if(mode===1){
    // Nine candlesticks. The narrow contours run along each wick.
    const i=Math.floor(ring/4);
    const h=.23+.13*sin(i*3+t*2);
    const stem=ring%4>1;
    out[0]=(i-4)*.238+(stem?.007:.074)*Math.sign(stem?p.c2:p.c);
    out[1]=highs[i]+sin(t*1.6+i*2)*.095+(h+(stem?.15:0))*Math.sign(stem?p.s2:p.s)*(stem?.92:.7);
    out[2]=(ring%2===0?-1:1)*(stem?.009:.086)+.12*cos(.7*t+i*.65);
  }else if(mode===2){
    // Radiating security layers.
    const s=.14+.91*f;
    out[0]=p.shieldX*s;
    out[1]=p.shieldY*s;
    out[2]=.3*sin(PI*f+t*.7)+.13*p.c2*s;
  }else{
    // A trefoil traced by a bundle of parallel paths.
    const phi=f*tau;
    const r=.16+.03*sin(4*p.a+t*2);
    out[0]=p.knotX+r*cos(phi);
    out[1]=p.knotY+r*sin(phi);
    out[2]=p.knotZ+r*sin(p.a+phi);
  }
}

export function ModeShape({mode}:{mode:number}){
  const selected=useRef(mode);
  const canvas=useRef<HTMLCanvasElement>(null);
  const wake=useRef<()=>void>(()=>{});
  const motion=useMotionEnabled();
  useEffect(()=>{selected.current=mode;wake.current()},[mode]);
  useEffect(()=>{
    const el=canvas.current!;
    const ctx=el.getContext("2d");
    if(!ctx)return;
    const model=new Float32Array(points*rings*3);
    const target=new Float64Array(3);
    let started=false,frame=0,visible=false,last=0,t=0;
    let dx=0,dy=0,tx=0,ty=0,spin=.48,tilt=.34;
    const canAnimate=motion&&!matchMedia("(prefers-reduced-motion:reduce)").matches;
    let color=getComputedStyle(el).color;
    const resize=new ResizeObserver(()=>{
      const ratio=Math.min(devicePixelRatio,1.5);
      el.width=Math.floor(el.clientWidth*ratio);el.height=Math.floor(el.clientHeight*ratio);schedule()
    });
    function render(now:number){
      frame=0;
      if(!visible||document.hidden)return;
      if(canAnimate)schedule();
      const delta=Math.min(80,now-last);
      if(delta<13&&canAnimate)return;
      last=now;
      if(canAnimate)t+=delta*.00062;
      const m=selected.current;
      const c=ctx!;
      c.clearRect(0,0,el.width,el.height);
      const size=Math.min(el.width,el.height)*.398;
      const strength=!canAnimate||!started?1:1-Math.exp(-delta/138);
      dx+=(tx-dx)*strength;dy+=(ty-dy)*strength;
      const yaw=m===0?.71+.45*sin(t*.68):m===3?t*.37:.28*sin(t*.86);
      const pitch=m===0?.54:m===3?.22*cos(.8*t):.05;
      spin+=(yaw-spin)*strength;tilt+=(pitch-tilt)*strength;
      const ry=spin+dx, rx=tilt+dy;
      const cy=cos(ry),sy=sin(ry),cx=cos(rx),sx=sin(rx);
      c.strokeStyle=color;c.fillStyle=color;
      c.lineWidth=Math.max(1,el.width*.0016);
      c.lineJoin="round";
      c.globalCompositeOperation="lighter";
      for(let i=0;i<rings;i++){
        c.beginPath();
        for(let j=0;j<points;j++){
          vertex(target,m,i,j,t);
          const idx=(i*points+j)*3;
          for(let k=0;k<3;k++)model[idx+k]+=(target[k]-model[idx+k])*strength;
          const x=model[idx],y=model[idx+1],z=model[idx+2];
          const wx=x*cy-z*sy;
          const wz=x*sy+z*cy;
          const wy=y*cx+wz*sx;
          const depth=wz*cx-y*sx;
          const scale=size*4.5/(4.5-depth);
          const px=wx*scale+el.width*.5,py=wy*scale+el.height*.5;
          c.lineTo(px,py);
          if((j+4*i+Math.floor(t*13))%37===0){
            const radius=(1.2+depth*.65)*el.width*.003;
            c.globalAlpha=.82;c.fillRect(px-radius,py-radius,2*radius,2*radius);
          }
        }
        c.closePath();c.globalAlpha=m===1?.65:.18+.39*(.5+.5*cos(i*.37-t*2.8));c.stroke();
      }
      started=true;
    }
    function schedule(){if(visible&&!frame&&!document.hidden)frame=requestAnimationFrame(render)}
    function move(e:PointerEvent){
      if(e.pointerType!=="mouse"||!canAnimate)return;
      tx=(e.offsetX/el.clientWidth-.5)*1.7;ty=(e.offsetY/el.clientHeight-.5)*1.4;
    }
    function reset(){tx=ty=0}
    wake.current=()=>{color=getComputedStyle(el).color;schedule()};
    const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()});
    watch.observe(el);resize.observe(el);
    el.addEventListener("pointermove",move);el.addEventListener("pointerleave",reset);
    document.addEventListener("visibilitychange",schedule);
    return ()=>{
      cancelAnimationFrame(frame);watch.disconnect();resize.disconnect();
      el.removeEventListener("pointermove",move);el.removeEventListener("pointerleave",reset);
      document.removeEventListener("visibilitychange",schedule);
    }
  },[motion]);
  return <canvas ref={canvas} className="mode-shape" aria-hidden="true"/>;
}
