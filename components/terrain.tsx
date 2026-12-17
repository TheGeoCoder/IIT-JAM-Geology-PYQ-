"use client";

import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "./motion-preference";
import { sections } from "@/lib/exam";

const points = [
  { name:"Mountain building", topic:"Structural Geology" },
  { name:"River valleys", topic:"Geomorphology" },
  { name:"Rock layers", topic:"Stratigraphy" }
];

export function Terrain({counts}:{counts:Record<string,number>}) {
  const scene = useRef<HTMLDivElement>(null);
  const [active,set]=useState(-1);
  useEffect(()=>{
    const el=scene.current!, hero=el.parentElement!;
    const media=matchMedia("(pointer:fine)");
    function move(e:PointerEvent) {
      if (!media.matches || reducedMotion()) return;
      const rect=hero.getBoundingClientRect();
      el.style.setProperty("--dx", ((e.clientX-rect.left)/rect.width-.5)*-14+"px");
      el.style.setProperty("--dy", ((e.clientY-rect.top)/rect.height-.5)*-10+"px");
    }
    function leave() {
      el.style.setProperty("--dx","0px");
      el.style.setProperty("--dy","0px");
    }
    function dismiss(e:Event) { if (!el.contains(e.target as Node)) set(-1); }
    hero.addEventListener("pointermove",move);
    hero.addEventListener("pointerleave",leave);
    document.addEventListener("pointerdown",dismiss);
    return ()=>{
      hero.removeEventListener("pointermove",move);
      hero.removeEventListener("pointerleave",leave);
      document.removeEventListener("pointerdown",dismiss);
    };
  },[]);
  return <div className="terrain" ref={scene} onKeyDown={e=>{if(e.key==="Escape") set(-1);}}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))set(-1);}}>
    <div className="landscape" aria-hidden="true"/>
    {points.map(({name,topic},i)=><div key={topic} className="site-pin" data-open={active===i}>
      <button aria-label={"Explore "+name} aria-expanded={active===i} onClick={()=>set(active===i?-1:i)}>
        <Plus size={14} strokeWidth={3}/>
      </button>
      {active===i && <Link href={{pathname:"/preview",query:{topic}}} className="field-note">
        <strong>{name}<ArrowUpRight size={17}/></strong>
        <span>{topic} · {counts[topic]} questions</span>
      </Link>}
    </div>)}
  </div>;
}

export function PatternCards() {
  const [active,set]=useState("");
  return <div className="pattern-grid">
    {sections.map(s=><article key={s.id} className="section-card" data-section={s.id} data-open={active===s.id}>
      <button aria-expanded={active===s.id} aria-controls={"rule-"+s.id} onClick={()=>set(active===s.id?"":s.id)}>
        <span className="specimen" aria-hidden="true"/>
        <span className="relative block">
          <span className="section-label">Section {s.id} <span>·</span> {s.type}<Plus size={15}/></span>
          <span className="section-title">{s.title}</span>
          <span className="section-caption">{s.count} Questions <span>·</span> {s.marks} Marks</span>
        </span>
      </button>
      <div className="rule" id={"rule-"+s.id} aria-hidden={active!==s.id}>
        <div><p>{s.rule}</p></div>
      </div>
    </article>)}
  </div>;
}
