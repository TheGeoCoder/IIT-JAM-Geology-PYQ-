"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/components/usage";
import { ArrowRight, ArrowUpRight, Box, Check, CircleDot, Diamond, Globe2, Orbit, Pickaxe, Sparkles } from "lucide-react";
import { Crystals, Hardness } from "./minerals";
import { Optics, Qapf } from "./optics";
import { Waves, Epicenter } from "./seismology";

const lessons = [
  { id:"crystals", label:"Crystal systems", icon:Box, lesson:Crystals,
    source:"IUCr · Crystal physics", url:"https://www.iucr.org/what-we-do/education/pamphlets/introduction-crystal-physics",
    question:"A cell has three unequal edges and three right angles. Which system typically fits?",
    answers:["Monoclinic","Orthorhombic","Tetragonal"], correct:1,
    why:"Orthorhombic cells have three perpendicular axes, each with its own length." },
  { id:"mohs", label:"Mohs scale", icon:Pickaxe, lesson:Hardness,
    source:"National Park Service · Mohs scale", url:"https://www.nps.gov/articles/mohs-hardness-scale.htm",
    question:"Which mineral scratches orthoclase but is scratched by topaz?",
    answers:["Quartz","Apatite","Corundum"], correct:0,
    why:"Quartz ranks 7, between orthoclase at 6 and topaz at 8." },
  { id:"optics", label:"Indicatrix", icon:Orbit, lesson:Optics,
    source:"Mineralogical Society of America · Optical mineralogy", url:"https://msaweb.org/wp-content/uploads/2022/06/McNamee_Gunter_Lab_Manual.pdf",
    question:"What is the birefringence along an optic axis of calcite?",
    answers:["0.172","1.658","Zero"], correct:2,
    why:"The perpendicular section is circular, so the two vibration directions have equal indices." },
  { id:"qapf", label:"QAPF diagram", icon:Diamond, lesson:Qapf,
    source:"British Geological Survey · Igneous classification", url:"https://www.ugr.es/~agcasco/personal/IUGS/pdf-BGS/BGS_classificationschemeofigneousrocks.pdf#page=37",
    question:"Which pair is kept separate on the QAPF diagram?",
    answers:["Q and P","Q and F","A and P"], correct:1,
    why:"Free silica and feldspathoids are incompatible in an equilibrium assemblage." },
  { id:"seismic", label:"Seismic waves", icon:Globe2, lesson:Waves,
    source:"EarthScope · Seismic shadow zones", url:"https://ngf.earthscope.org/hq/inclass/animation/seismic_shadow_zone_basic_introduction",
    question:"Which direct body waves reach a station 120° from a shallow earthquake?",
    answers:["P only","P and S","Neither"], correct:2,
    why:"120° lies in both shadow zones. Other phases, including converted waves, may still arrive." },
  { id:"epicenter", label:"Epicenter", icon:CircleDot, lesson:Epicenter,
    source:"EarthScope · Earthquake location", url:"https://ngf.earthscope.org/hq/inclass/fact-sheet/how_are_earthquakes_located",
    question:"If each wave type travels at a constant speed, which station is closest?",
    answers:["Shortest S–P delay","Longest S–P delay","Largest amplitude"], correct:0,
    why:"P waves outrun S waves. The time gap increases with distance." }
];

export function Lab() {
  const [index, setIndex] = useState(0);
  const [answer, choose] = useState(-1);
  const lastLesson=useRef(-1);
  function recordLesson(i:number) {
    if(lastLesson.current===i)return;
    lastLesson.current=i;
    track("lab-open",lessons[i].id);
  }
  const { lesson:Lesson, question, answers, correct, why, source, url } = lessons[index];
  useEffect(() => {
    function sync() {
      const selected=Math.max(0,lessons.findIndex(l => l.id === location.hash.slice(1)));
      recordLesson(selected);
      setIndex(selected);
      choose(-1);
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function open(i:number) {
    if(i===index)return;
    recordLesson(i);
    history.pushState(null,"","#"+lessons[i].id);
    setIndex(i);
    choose(-1);
    if (document.getElementById("lab-menu")!.getBoundingClientRect().top < 78)
      document.getElementById("lab-menu")!.scrollIntoView({block:"start"});
  }
  const next = (index+1)%lessons.length;
  return <div className="wrap lab">
    <div className="lab-heading">
      <h1>Visual <em>Lab</em><span>.</span></h1>
      <p>Rotate a crystal, trace a wave or locate an earthquake.</p>
    </div>
    <div id="lab-menu" role="group" aria-label="Geology lessons">
      {lessons.map(({label,icon:Icon,id},i)=>
        <button key={id} aria-pressed={index===i} onClick={()=>open(i)}><Icon size={19}/>{label}</button>)}
    </div>
    <section key={index} className="lab-body" aria-label={lessons[index].label}>
      <Lesson />
      <div className="lab-check">
        <div><h3><Sparkles size={16}/> Quick check</h3><p>{question}</p></div>
        <div className="lab-answers">{answers.map((v,i)=>
          <button key={v} onClick={()=>{
            if(answer===-1)track("lab-check",lessons[index].id);
            choose(i);
          }} aria-pressed={answer===i} data-right={i===correct}>
            {answer===i && i===correct && <Check size={16}/>} {v}
          </button>)}</div>
        {answer!==-1 && <p role="status">{answer===correct ? "Correct! " : "Try again. "}{why}</p>}
      </div>
      <div className="lab-end">
        <a target="_blank" rel="noreferrer" href={url}>{source}<ArrowUpRight size={15}/></a>
        <button onClick={()=>open(next)}>Next · {lessons[next].label} <ArrowRight size={17}/></button>
      </div>
    </section>
  </div>;
}
