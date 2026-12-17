"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, BookOpen, Check, Flag, Play, Timer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Guide } from "@/components/guide";
import { sections } from "@/lib/exam";
import type { Attempt } from "@/lib/attempt";

export function Panel({title, close, children}: {
  title: string; close: () => void; children: React.ReactNode
}) {
  return <Dialog.Root open onOpenChange={open => {if (!open) close();}}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 bg-black/45 z-40 backdrop-blur-xs"/>
      <Dialog.Content aria-describedby={undefined} className="guide mock-dialog">
        <div className="flex items-center justify-between gap-2 mb-4">
          <Dialog.Title className="heading">{title}</Dialog.Title>
          <Dialog.Close asChild><Button size="icon" variant="ghost" aria-label="Close"><X size={19}/></Button></Dialog.Close>
        </div>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

export function Lobby({year, years, begin}: {year:number; years:number[]; begin:(practice:boolean)=>void}) {
  const [practice, set] = useState(false);
  const router = useRouter();
  return <div className="wrap subpage lobby">
    <Link href="/tests" className="backlink"><ArrowLeft size={17}/> All papers</Link>
    <div className="lobby-card">
      <div className="lobby-cover">
        <p className="kicker">IIT JAM · Geology (GG)</p>
        <h1 className="page-title">Mock test <em>{year}</em></h1>
        <p className="mt-4 font-medium">60 questions &nbsp; / &nbsp; 100 marks &nbsp; / &nbsp; 3 sections</p>
        <label className="mt-6 inline-flex items-center gap-2 text-sm font-semibold">Paper
          <select value={year} onChange={e=>router.push("/mock?year=" + e.target.value)}
            className="border border-outline rounded-lg bg-surface px-3 py-2">
            {years.map(y=><option key={y}>{y}</option>)}
          </select>
        </label>
      </div>
      <div className="lobby-body">
        <div>
          <div className="flex justify-between items-center mb-3"><h2 className="text-xl font-bold">Exam pattern</h2><Guide compact/></div>
          {sections.map(s=><div key={s.id} className="lobby-section">
            <span>{s.id}</span>
            <div className="grow"><b>{s.type}</b> · {s.title}<div className="text-sm text-muted">{s.count} questions</div></div>
            <strong>{s.marks} marks</strong>
          </div>)}
          <p className="mt-4 text-sm text-muted">Wrong MCQs lose ⅓ of the question’s marks. MSQs require an exact match. No penalty for MSQs, NATs or blanks.</p>
        </div>
        <div>
          <h2 className="text-xl font-bold mb-4">Choose your mode</h2>
          {[false,true].map((mode,i)=><button key={i} className="mode" aria-pressed={practice===mode} onClick={()=>set(mode)}>
            {mode ? <BookOpen size={21}/> : <Timer size={21}/>}
            <span className="grow"><b>{mode ? "Practice" : "Timed mock"}</b>
              <span className="block text-sm mt-1 text-muted">{mode ? "Pause anytime and reveal solutions." : "3 hours, no pause. Submits at zero."}</span></span>
            <span className="indicator">{practice===mode && <Check size={14}/>}</span>
          </button>)}
          <Button className="w-full mt-3" onClick={()=>begin(practice)}>
            <Play size={16} fill="currentColor"/> {practice ? "Start practice" : "Start timed test"}
          </Button>
          <p className="text-muted mt-3 text-sm">Progress saves in this browser. A timed test keeps running if you leave.</p>
          <Link className="backlink mt-4" href={"/preview?year="+year}>Preview without starting <ArrowRight size={15}/></Link>
        </div>
      </div>
    </div>
  </div>;
}

export function Palette({a, answered, jump}: {a:Attempt; answered:boolean[]; jump:(i:number)=>void}) {
  const done = answered.filter(Boolean).length;
  return <div className="palette">
    <div className="flex justify-between gap-2 items-baseline">
      <h2 className="font-bold text-lg">Questions</h2><b className="text-accent text-sm">{done} / 60 answered</b>
    </div>
    <div className="meter"><span style={{width:done/60*100+"%"}}/></div>
    {sections.map((s,j)=>{
      const from=[0,30,40][j];
      return <div key={s.id} className="palette-part">
        <div className="flex justify-between text-xs font-bold text-muted mb-2">
          <span>Section {s.id} · {s.type}</span><span>{answered.slice(from,from+s.count).filter(Boolean).length}/{s.count}</span>
        </div>
        <div className="palette-grid">
          {Array.from({length:s.count},(_,k)=>{
            const i=from+k, flag=a.flags.includes(i);
            const status=answered[i]?"Answered":a.visited.includes(i)?"Skipped":"Unseen";
            return <button key={i} data-status={status} aria-current={a.current===i?"step":undefined}
              aria-label={"Question "+(i+1)+", "+status+(flag?", flagged":"")} onClick={()=>jump(i)}>
              {i+1}{flag && <Flag size={11} fill="currentColor"/>}
            </button>;
          })}
        </div>
      </div>;
    })}
    <div className="legend">
      <span><i data-status="Answered"/>Answered</span><span><i data-status="Skipped"/>Skipped</span>
      <span><i/>Unseen</span><span><Flag size={13} fill="currentColor"/>Review ({a.flags.length})</span>
    </div>
  </div>;
}

export function Solution({year, n}: {year: number; n:number}) {
  const [solution,set] = useState<{answer:string; explanation:string|null; status:string}>();
  const [error,fail] = useState(false);
  async function reveal() {
    fail(false);
    try {
      const r=await fetch("/api/score",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({year,practiceQuestion:n})});
      if (!r.ok) throw Error();
      set(await r.json());
    } catch {fail(true);}
  }
  return <div className="mt-5">
    {!solution ? <Button variant="outline" size="sm" onClick={reveal}><BookOpen size={16}/>{error?"Try loading again":"Show solution"}</Button> :
      <div className="solution" role="status">
        <b>Accepted answer · {solution.answer}</b>
        <p className="mt-2">{solution.explanation || "An explanation is not yet available for this question."}</p>
        {solution.explanation && <small>{solution.status} explanation</small>}
      </div>}
  </div>;
}

