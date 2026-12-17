"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import { ArrowLeft, ArrowRight, ChartNoAxesColumn, ChevronRight, CircleCheck, CircleMinus,
  CircleX, Clock3, Compass, Gift, RotateCcw, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reducedMotion } from "@/components/motion-preference";
import { clock, elapsed, expired } from "@/lib/attempt";
import { sections } from "@/lib/exam";
import { type Submission, useLatestResult } from "./latest";
import { AnswerReview, type Filters, displayMarks } from "./review";
import "./results.css";

export function LatestResults() {
  const data=useLatestResult();
  if (data === undefined) return <div className="wrap subpage" role="status">Opening results…</div>;
  if (data) return <Results data={data}/>;
  return <div className="wrap subpage text-center">
    <Compass size={42} className="mx-auto text-accent mb-5"/>
    <h1 className="heading">No test submitted in this tab</h1>
    <p className="text-muted my-5">Finish a mock or practice paper to see your score and review your answers.</p>
    <Button asChild><Link href="/tests">Choose a paper <ArrowRight size={16}/></Link></Button>
  </div>;
}

function ScoreRing({score}: {score:number}) {
  const [value,set]=useState(score);
  useEffect(()=>{
    if (reducedMotion()) return;
    const controls=animate(0,score,{duration:1.05,ease:"easeOut",onUpdate:set});
    return ()=>controls.stop();
  },[score]);
  return <div className="score-ring">
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="58" stroke="#fae2ae75" strokeWidth="2" fill="none" strokeDasharray="1 5.074"/>
      <circle cx="60" cy="60" r="51" fill="#07281f44" stroke="#ffffff27" strokeWidth="5"/>
      <circle cx="60" cy="60" r="51" pathLength="100" fill="none" stroke="#ffcd80" strokeLinecap="round"
        strokeWidth="5" strokeDasharray={Math.max(0,value)+" 100"} transform="rotate(-90 60 60)"/>
    </svg>
    <div aria-hidden="true"><b>{displayMarks(value)}</b><span>out of 100</span></div>
    <span className="sr-only">Score {displayMarks(score)} out of 100</span>
  </div>;
}

const outcomes = [
  {name:"correct",label:"Correct",icon:CircleCheck},
  {name:"wrong",label:"Wrong",icon:CircleX},
  {name:"skipped",label:"Skipped",icon:CircleMinus},
  {name:"awarded",label:"Marks to all",icon:Gift}
] as const;
const pct=(v:number|null)=>v===null?"—":v+"%";

export function Results({data, reset}:{data:Submission; reset?:()=>void}) {
  const {year,attempt:a,result:r}=data;
  const [filters,change]=useState<Filters>({});
  const review=useRef<HTMLHeadingElement>(null);
  function inspect(next:Filters) {
    change(next);
    requestAnimationFrame(()=>{
      review.current?.focus({preventScroll:true});
      review.current?.scrollIntoView({block:"start"});
    });
  }
  useEffect(()=>{window.scrollTo({top:0,behavior:"instant"});},[]);
  return <div className="report wrap subpage">
    <div className="result-heading">
      <div>
        <p className="kicker">IIT JAM {year} · Geology · {a.practice?"Practice":"Timed mock"}</p>
        <h1 className="page-title">Test results</h1>
      </div>
      <div className="flex items-center flex-wrap gap-3">
        <Button variant="outline" size="sm" asChild><Link href="/tests"><ArrowLeft size={16}/>All papers</Link></Button>
        {reset ? <Button size="sm" onClick={reset}><RotateCcw size={15}/>Try again</Button> :
          <Button size="sm" asChild><Link href={"/mock?year="+year}><RotateCcw size={15}/>Retake test</Link></Button>}
      </div>
    </div>
    <section className="report-hero" aria-label="Score summary">
      <ScoreRing score={r.score}/>
      <div className="score-detail">
        <div className="report-eyebrow">{expired(a,Date.now())?"Time’s up · Auto-submitted":"Test submitted"}</div>
        <h2>{r.attempted} <span>of {r.total-r.awarded} attempted</span></h2>
        <div className="score-meta">
          <span><Target size={17}/>{pct(r.accuracy)} accuracy</span>
          <span><Clock3 size={17}/>{clock(elapsed(a,Date.now()))} taken</span>
        </div>
        <button onClick={()=>inspect({})}>Review answers <ArrowRight size={16}/></button>
      </div>
      <dl className="ledger">
        <div><dt>Marks earned</dt><dd>+{r.earned-r.bonus}</dd></div>
        {!!r.awarded && <div><dt>Marks to all</dt><dd>+{r.bonus}</dd></div>}
        <div><dt>MCQ penalties</dt><dd>{displayMarks(-r.penalty)}</dd></div>
        <div><dt>Final score</dt><dd>{displayMarks(r.score)} / {r.maximum}</dd></div>
      </dl>
    </section>
    <div className="outcome-row">
      {outcomes.map(({name,label,icon:Icon})=>name==="awarded" && !r.awarded?null:
        <button key={name} data-state={name} onClick={()=>inspect({state:name})} disabled={!r[name]}>
          <Icon size={21}/><b>{r[name]}</b> {label}<ChevronRight size={15}/>
        </button>)}
    </div>
    {!!r.awarded && <p className="text-muted text-sm mt-3">The key gives everyone {r.bonus} marks for {r.awarded} questions. These are excluded from attempts and accuracy.</p>}
    <div className="breakdowns">
      <section className="analysis-card section-results">
        <h2>Section scores</h2>
        <p className="report-hint">Choose a section to review its answers.</p>
        {r.sections.map((s,i)=><button key={s.name} data-section={s.name} onClick={()=>inspect({section:s.name})}>
          <span className="section-label">Section {s.name} · {sections[i].type}<ChevronRight size={16}/></span>
          <span className="section-value"><b>{displayMarks(s.score)}</b> / {s.maximum} marks</span>
          <span className="section-counts">{s.correct} correct · {s.wrong} wrong · {s.skipped} skipped{ !!s.awarded && " · "+s.awarded+" awarded"}</span>
          <span className="specimen" aria-hidden="true"/>
        </button>)}
        <p className="report-hint">Penalties use exact thirds. Scores are rounded to two decimals for display.</p>
      </section>
      <section className="analysis-card topic-results">
        <h2>Topic performance</h2>
        <p className="report-hint">Accuracy is correct answers divided by attempts. A dash means no attempts. Choose a topic to review it.</p>
        <div className="topic-line topic-label"><span>Topic</span><span>Correct / tried</span><span>Accuracy</span><span>Score</span><span/></div>
        {r.topics.map((t,i)=><button key={t.name} className="topic-line" onClick={()=>inspect({topic:t.name})}>
          <b>{t.name}</b><span>{t.correct} / {t.attempted}</span>
          <span className="topic-bar"><i><span style={{width:pct(t.accuracy??0),animationDelay:i*45+"ms"}}/></i>{pct(t.accuracy)}</span>
          <span>{displayMarks(t.score)} / {t.maximum}</span>
          <ChevronRight size={15}/>
        </button>)}
      </section>
    </div>
    <h2 className="heading review-heading" ref={review} tabIndex={-1}>Answer review</h2>
    <AnswerReview data={data} filters={filters} change={change}/>
    <div className="report-bottom">
      <span>{reset ? "Storage unavailable. This result will disappear on refresh." : "Only the latest result is kept in this tab."}</span>
      <button onClick={()=>window.scrollTo({top:0})}><ChartNoAxesColumn size={16}/> Back to scores</button>
    </div>
  </div>;
}
