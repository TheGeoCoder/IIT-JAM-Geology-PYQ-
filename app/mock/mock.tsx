"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Calculator as CalcIcon, Check, Clock3, Flag, Grid3X3, Pause, Play, RotateCcw, Send } from "lucide-react";
import { Prompt } from "@/components/prompt";
import { Button } from "@/components/ui/button";
import type { PreviewQuestions } from "@/lib/paper";
import { sections } from "@/lib/exam";
import { isAnswered, type Result } from "@/lib/grading";
import { clock, duration, elapsed, expired, finish, pause, start, type Attempt } from "@/lib/attempt";
import { Calculator, Answers, type Calc } from "./inputs";
import { useRouter } from "next/navigation";
import { Results } from "../results/results";
import { saveResult } from "../results/latest";
import { Lobby, Palette, Panel, Solution } from "./panels";
import { track } from "@/components/usage";

type Props = {year:number; years:number[]; questions:PreviewQuestions};

export function Mock({ year, years, questions }: Props) {
  const router = useRouter();
  const storageKey = "strata-attempt-v1-" + year;
  const [ready, setReady] = useState(false);
  const [a, setAttempt] = useState<Attempt>();
  const [storageError, warn] = useState(false);
  const [now, tick] = useState(0);
  const [result, setResult] = useState<Result>();
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [dialog, open] = useState<"palette"|"submit"|"calculator"|null>(null);
  const [calc,setCalc] = useState<Calc>({display:"0"});
  const [backward, setBackward] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  function save(next?: Attempt) {
    setAttempt(next);
    try {
      if (next) localStorage.setItem(storageKey, JSON.stringify(next));
      else localStorage.removeItem(storageKey);
    } catch { warn(true); }
  }
  useEffect(()=>{
    const time=Date.now();
    tick(time);
    try {
      const data=localStorage.getItem(storageKey);
      if (data) {
        const saved:Attempt = JSON.parse(data);
        if (saved.started && saved.answers && saved.visited && saved.flags && questions[saved.current]) {
          setAttempt(expired(saved,time) ? finish(saved,time) : saved);
        }
      }
    } catch {warn(true);}
    setReady(true);
  },[storageKey,questions]);

  useEffect(()=>{
    if (!a || a.stopped || a.pausedAt) return;
    function update() {
      const time=Date.now();
      tick(time);
      if (a && expired(a,time)) setAttempt(current => current && finish(current,time));
    }
    update();
    const timer=window.setInterval(update,500);
    window.addEventListener("pageshow",update);
    document.addEventListener("visibilitychange",update);
    return ()=>{
      clearInterval(timer);
      window.removeEventListener("pageshow",update);
      document.removeEventListener("visibilitychange",update);
    };
  },[a]);

  useEffect(()=>{
    if (!a?.stopped) return;
    open(null);
    const controller=new AbortController();
    try {localStorage.setItem(storageKey,JSON.stringify(a));} catch {warn(true);}
    setFailed(false);
    fetch("/api/score",{method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({year, answers:a.answers}),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(20000)])})
      .then(r=>{if(!r.ok) throw Error(); return r.json();})
      .then(data=>{
        if (controller.signal.aborted) return;
        const saved = saveResult({year, attempt:a, questions, result:data});
        track(a.practice?"practice-finish":"timed-finish",String(year));
        // Clear only the submitted attempt. Leave newer attempts in other tabs intact.
        try {
          if (localStorage.getItem(storageKey)===JSON.stringify(a)) localStorage.removeItem(storageKey);
        } catch {warn(true);}
        if (saved) router.replace("/results");
        else setResult(data);
      })
      .catch(()=>{if (!controller.signal.aborted) setFailed(true);});
    return ()=>controller.abort();
  },[a,year,storageKey,retry,questions,router]);

  function scrollTop() {
    window.scrollTo({top:0,behavior:"instant"});
  }
  if (!ready) return <div className="wrap subpage text-muted" role="status">Opening paper…</div>;
  if (!a) return <Lobby year={year} years={years} begin={practice=>{
    const time=Date.now();
    tick(time);
    save(start(practice,time));
    track(practice?"practice-start":"timed-start",String(year));
    scrollTop();
  }}/>;
  if (a.stopped && result) return <Results data={{year, attempt:a, questions, result}}
    reset={()=>{setResult(undefined);setCalc({display:"0"});save();scrollTop();}}/>;
  if (a.stopped) return <div className="wrap subpage text-center" role="status">
    <h1 className="heading">{failed ? "Scoring unavailable" : "Calculating results…"}</h1>
    {failed && <><p className="my-5">Your answers are locked. Reconnect and retry scoring.</p>
      <Button onClick={()=>setRetry(r=>r+1)}>Retry scoring</Button></>}
  </div>;
  if (a.pausedAt) return <div className="wrap subpage text-center">
    <div className="summary-card pt-10">
      <p className="kicker">JAM {year} · {clock(elapsed(a,now))}</p>
      <h1 className="heading mb-6">Practice paused</h1>
      <Button onClick={()=>{const t=Date.now();tick(t);save(pause(a,t));}}><Play size={16}/> Resume practice</Button>
    </div>
  </div>;

  const attempt=a;
  const q=questions[a.current], n=q.questionNumber, section=n<=30?0:n<=40?1:2;
  const value=a.answers[n] ?? "", flag=a.flags.includes(a.current);
  const answered=questions.map(item=>isAnswered(item.type,a.answers[item.questionNumber]));
  const count=answered.filter(Boolean).length;
  const ms=a.practice?elapsed(a,now):duration-elapsed(a,now);
  function update(patch: Partial<Attempt>) {
    const time=Date.now();
    save(expired(attempt,time) ? finish(attempt,time) : {...attempt,...patch});
  }
  function jump(i:number) {
    if (!questions[i]) return;
    open(null);
    setBackward(i < attempt.current);
    update({current:i, visited:attempt.visited.includes(i)?attempt.visited:[...attempt.visited,i]});
    scrollTop();
    requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));
  }
  const palette=<Palette a={a} answered={answered} jump={jump}/>;
  return <div className="exam">
    <div className="exam-bar">
      <div className="exam-width">
        <div className="exam-label"><span className="exam-icon"/><div>
          <b>JAM {year}</b><span>Geology · {a.practice?"Practice":"Timed mock"}</span>
        </div></div>
        <div className="timer" role="timer" aria-label={a.practice?"Time elapsed":"Time remaining"} data-urgent={!a.practice && ms<=300000}>
          <Clock3 size={18}/><span>{a.practice?"Elapsed":"Time left"}</span><b>{clock(ms)}</b>
        </div>
        <div className="toolbar">
          {a.practice && <button title="Pause practice" aria-label="Pause practice" onClick={()=>save(pause(a,Date.now()))}><Pause size={17}/></button>}
          <button aria-label="Calculator" title="Calculator" onClick={()=>open("calculator")}><CalcIcon size={18}/><span>Calculator</span></button>
          <button aria-label="Question palette" className="palette-toggle" onClick={()=>open("palette")}><Grid3X3 size={18}/><span>{count}/60</span></button>
          <Button size="sm" onClick={()=>open("submit")}>Submit <Send size={14}/></Button>
        </div>
      </div>
    </div>
    <div className="exam-width exam-grid">
      <div className="min-w-0">
        <div className="sections">
          {sections.map((s,i)=><button key={s.id} onClick={()=>jump([0,30,40][i])}
            aria-pressed={i===section}><b>{s.id}</b><span>{s.type}</span><small>{["1–30","31–40","41–60"][i]}</small></button>)}
        </div>
        {storageError && <p role="alert">Browser storage unavailable. Keep this tab open to retain your answers.</p>}
        <article className="question-card">
          <div className="question-top">
            <h1 ref={heading} tabIndex={-1}>Question {n} <small>/ 60</small></h1>
            <button className="flag" aria-pressed={flag} onClick={()=>update({flags:flag?a.flags.filter(i=>i!==a.current):[...a.flags,a.current]})}>
              <Flag size={16} fill={flag?"currentColor":"none"}/>{flag?"Marked":"Mark for review"}
            </button>
          </div>
          <div className="mark-line"><b>{q.type}</b><span>+{q.marks} {q.marks===1?"mark":"marks"}</span>
            <span>{section===0 ? (q.marks===1?"−⅓":"−⅔")+" if wrong":"No penalty"}</span>
          </div>
          {q.sectionNumber && q.sectionNumber!==n && <p className="text-sm mb-4 text-muted">Printed as Q{q.sectionNumber} in Section {sections[section].id}</p>}
          <div key={n} className="question-body" data-back={backward}>
            <Prompt q={q} interactive/>
            <Answers q={q} value={value} change={v=>update({answers:{...a.answers,[n]:v}})}/>
            {a.practice && <Solution year={year} n={n}/>}
          </div>
          <div className="question-tail">
            <button disabled={!value} onClick={()=>update({answers:{...a.answers,[n]:""}})}><RotateCcw size={14}/> Clear answer</button>
            {answered[a.current] && <span role="status"><Check size={15}/>{storageError?"Answered":"Answer saved"}</span>}
          </div>
        </article>
        <div className="question-controls">
          <Button size="sm" variant="outline" disabled={!a.current} onClick={()=>jump(a.current-1)}><ArrowLeft size={16}/>Previous</Button>
          <span>{count} of 60 answered</span>
          <Button size="sm" onClick={()=>n===60?open("submit"):jump(a.current+1)}>
            {n===60?"Finish":answered[a.current]?"Save & next":"Next"} <ArrowRight size={16}/>
          </Button>
        </div>
      </div>
      <aside>{palette}</aside>
    </div>
    {dialog==="palette" && <Panel title="Question palette" close={()=>open(null)}>{palette}</Panel>}
    {dialog==="calculator" && <Panel title="Calculator" close={()=>open(null)}><Calculator state={calc} set={setCalc}/></Panel>}
    {dialog==="submit" && <Panel title="Submit test?" close={()=>open(null)}>
      <p>{count} answered · {60-count} unanswered · {a.flags.length} marked for review</p>
      <p className="text-muted mt-3 text-sm">All saved answers count, including those marked for review. You can’t change them after submission.</p>
      {a.flags.length>0 && <button className="backlink mt-4" onClick={()=>jump(Math.min(...a.flags))}><Flag size={16}/> Go to first flagged question</button>}
      <div className="flex flex-wrap justify-end gap-3 mt-6">
        <Button variant="outline" size="sm" onClick={()=>open(null)}>Keep working</Button>
        <Button size="sm" onClick={()=>{save(finish(a,Date.now()));scrollTop();}}>Submit test <Send size={15}/></Button>
      </div>
    </Panel>}
  </div>;
}
