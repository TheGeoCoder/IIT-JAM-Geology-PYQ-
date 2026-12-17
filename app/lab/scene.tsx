import { useEffect, useRef, useState, type ReactNode } from "react";
import { Move3D, Pause, Play, RotateCcw } from "lucide-react";

export type Vec = [number, number, number];
export type Project = (p:Vec)=>Vec;
export const rad = Math.PI/180;
export const clamp = (n:number,min:number,max:number)=>Math.min(max,Math.max(min,n));
export const range = (n:number)=>Array.from({length:n},(_,i)=>i);
export const scale = ([x,y,z]:Vec,r:number):Vec=>[x*r,y*r,z*r];
export const path = (points:Vec[])=>points.map(([x,y])=>x.toFixed(2)+","+y.toFixed(2)).join(" ");
export const projection = (yaw:number,pitch:number):Project => {
  const c=Math.cos(yaw*rad),s=Math.sin(yaw*rad),u=Math.cos(pitch*rad),v=Math.sin(pitch*rad);
  return ([x,y,z])=>[x*c+y*s, (x*s-y*c)*v-z*u, (y*c-x*s)*u-z*v];
};

export function Scene({title,subtitle,children,initial=[35,23],limit=85,minimum=-limit,tools,custom=false,caption,onRegion}:{
  caption?:string;onRegion?:(region:string)=>void;
  title:string;subtitle:string;initial?:[number,number];limit?:number;minimum?:number;tools?:ReactNode;custom?:boolean;
  children:(project:Project,yaw:number,pitch:number)=>ReactNode;
}) {
  const [[yaw,pitch],turn]=useState(initial);
  const [playing,play]=useState(false);
  const drag=useRef<[number,number,number,number,string|null]|null>(null);
  useEffect(()=>{
    if(!playing) return;
    let last=performance.now(),frame=0;
    function tick(t:number) {
      if(t-last>32) {
        const amount=Math.min(t-last,80)*.018;
        turn(([x,y])=>[(x+amount)%360,y]);
        last=t;
      }
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[playing]);
  const rotate=(x:number,y:number)=>turn([x,clamp(y,minimum,limit)]);
  return <div className="lab-scene">
    <div className="scene-title"><strong>{title}</strong><span>{subtitle}</span></div>
    <div className="scene-tools">{tools}
      <button title={playing?"Pause rotation":"Play rotation"} aria-label={playing?"Pause rotation":"Play rotation"} onClick={()=>play(!playing)}>
        {playing?<Pause size={16}/>:<Play size={16}/>}</button>
      <button title="Reset view" aria-label="Reset view" onClick={()=>{play(false);turn(initial);}}><RotateCcw size={17}/></button>
    </div>
    <div className="lab-drag" tabIndex={0} role="group" aria-label={title+". Drag or use arrow keys to rotate."}
      onPointerDown={e=>{
        if(!e.isPrimary || e.button!==0)return;
        play(false);
        e.currentTarget.setPointerCapture(e.pointerId);
        const region=(e.target as Element).closest("[data-region]")?.getAttribute("data-region")??null;
        drag.current=[e.clientX,e.clientY,yaw,pitch,region];
      }}
      onPointerMove={e=>{
        if(!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId))return;
        const [x,y,a,b]=drag.current;
        if(drag.current[4] && Math.hypot(e.clientX-x,e.clientY-y)<6)return;
        drag.current[4]=null;
        rotate(a+(e.clientX-x)*.55,b+(e.clientY-y)*.45);
      }}
      onPointerUp={e=>{
        if(e.isPrimary && drag.current?.[4])onRegion?.(drag.current[4]);
        drag.current=null;
      }}
      onLostPointerCapture={()=>drag.current=null}
      onKeyDown={e=>{
        if(!["ArrowDown","ArrowUp","ArrowLeft","ArrowRight"].includes(e.key)) return;
        e.preventDefault();play(false);
        rotate(yaw+(e.key==="ArrowLeft"?-10:e.key==="ArrowRight"?10:0),pitch+(e.key==="ArrowUp"?-8:e.key==="ArrowDown"?8:0));
      }}>
      {custom ? children(projection(yaw,pitch),yaw,pitch) :
        <svg viewBox="-230 -190 460 380" aria-hidden="true">{children(projection(yaw,pitch),yaw,pitch)}</svg>}
    </div>
    <div className="drag-hint"><Move3D size={16}/> Drag to rotate {caption && <span>· {caption}</span>}</div>
  </div>;
}

export function Choices({values,index,onChange,label}:{values:string[];index:number;onChange:(i:number)=>void;label:string}){
  return <div className="lab-choices" role="group" aria-label={label}>
    {values.map((s,i)=><button key={s} aria-pressed={index===i} onClick={()=>onChange(i)}>{s}</button>)}
  </div>;
}
export function Slider({label,value,set,min=0,max=100,step=1,unit="%"}:{
  label:string;value:number;set:(v:number)=>void;min?:number;max?:number;step?:number;unit?:string
}){
  return <label className="lab-slider">{label}<b>{value}{unit}</b>
    <input type="range" aria-label={label} value={value} min={min} max={max} step={step}
      onChange={e=>set(Number(e.target.value))}/>
  </label>;
}

export function Heading({subject,title,children}:{subject:string;title:string;children:ReactNode}) {
  return <><div className="lab-subject">{subject}</div><h2>{title}</h2><p>{children}</p></>;
}
export function Stats({data}:{data:[string,string][]}) {
  return <dl className="lab-stats">{data.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}
