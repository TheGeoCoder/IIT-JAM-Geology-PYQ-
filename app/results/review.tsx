"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check, Flag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Prompt } from "@/components/prompt";
import type { Outcome, ReviewItem } from "@/lib/grading";
import type { Submission } from "./latest";

export type Filters = {state?:Outcome|"flagged"; topic?:string; section?:string; index?:number};
export function displayMarks(value:number) {
  return String(Number(value.toFixed(2))).replace("-", "−");
}
const labels = {correct:"Correct", wrong:"Wrong", skipped:"Skipped", awarded:"Marks to all", flagged:"Flagged"};

function reason(item: ReviewItem, type:string) {
  if (item.outcome==="awarded") return "The official key gives everyone full marks for this question, including students who left it blank.";
  if (item.outcome==="skipped") return item.answer ? "This entry was incomplete, so it counted as skipped with no penalty." : "You left this question blank. No marks were deducted.";
  if (item.outcome==="correct") {
    if (type==="NAT") return "Your number matches an accepted value or falls within an inclusive range.";
    return type==="MSQ" ? "Your selection matches a complete accepted combination." : "Your choice matches the key.";
  }
  if (type==="MCQ") return "An incorrect MCQ loses one third of its value. This answer costs "+(item.marks===1?"⅓ mark.":"⅔ mark.");
  if (type==="NAT") return "Your number is outside the accepted values. Range endpoints count. There is no negative marking.";
  const explain=item.accepted.map(group=>{
    const letters=group.split(", ");
    const missing=letters.filter(v=>!item.answer.includes(v));
    const extra=[...item.answer].filter(v=>!letters.includes(v));
    return "For "+group+" — "+[missing.length?"missing "+missing.join(", "):"", extra.length?"extra "+extra.join(", "):""].filter(Boolean).join(" and ");
  });
  return "A complete combination is required. "+explain.join(". ") + ". No partial credit or penalty.";
}

export function AnswerReview({data,filters,change}:{
  data:Submission; filters:Filters; change:(f:Filters)=>void
}) {
  const {result,attempt,questions}=data;
  const {state,topic,section,index=0}=filters;
  const flagged=(n:number)=>attempt.flags.includes(n-1);
  const rows=result.review.filter(row=>(!state || (state==="flagged"?flagged(row.number):state===row.outcome))
    && (!section || section===row.section) && (!topic || topic===row.topic));
  const current=rows[index];
  const q=current && questions[current.number-1];
  const first=useRef<HTMLDivElement>(null);
  function move(i:number) {
    change({...filters,index:i});
    first.current?.focus({preventScroll:true});
    first.current?.scrollIntoView({block:"start"});
  }
  function filter(next:Filters) {
    change({...filters,...next,index:0});
  }
  return <>
    <div className="review-filters">
      <select aria-label="Review outcome" value={state??""} onChange={e=>filter({state:e.target.value as Filters["state"]})}>
        <option value="">All outcomes</option>
        {Object.entries(labels).map(([value,label])=>
          (value!=="awarded"||result.awarded>0) && <option key={value} value={value}>{label}</option>)}
      </select>
      <select aria-label="Review section" value={section??""} onChange={e=>filter({section:e.target.value})}>
        <option value="">All sections</option>
        <option value="A">A · MCQ</option><option value="B">B · MSQ</option><option value="C">C · NAT</option>
      </select>
      <select aria-label="Review topic" value={topic??""} onChange={e=>filter({topic:e.target.value})}>
        <option value="">All topics</option>
        {result.topics.map(t=><option key={t.name}>{t.name}</option>)}
      </select>
      {(state||section||topic) && <button onClick={()=>change({})}><X size={15}/>Clear filters</button>}
      <span aria-live="polite">{rows.length} of {result.total} questions</span>
    </div>
    {!current ? <div className="analysis-card text-center">
      <p className="mb-4">No questions match these filters.</p>
      <Button variant="outline" size="sm" onClick={()=>change({})}>Show all questions</Button>
    </div> :
      <div className="review-card analysis-card" ref={first} tabIndex={-1}>
        <div className="review-toolbar">
          <select aria-label="Jump to reviewed question" value={index} onChange={e=>move(Number(e.target.value))}>
            {rows.map((item,i)=><option key={item.number} value={i}>Question {item.number} · {labels[item.outcome]}{flagged(item.number)?" ⚑":""}</option>)}
          </select>
          <div>
            <button disabled={!index} aria-label="Previous reviewed question" onClick={()=>move(index-1)}><ArrowLeft size={17}/></button>
            <span>{index+1} / {rows.length}</span>
            <button disabled={index+1>=rows.length} aria-label="Next reviewed question" onClick={()=>move(index+1)}><ArrowRight size={17}/></button>
          </div>
        </div>
        <div className="review-content" key={current.number}>
          <article>
            <p className="review-meta">{current.topic} · Section {current.section} · {q.type}
              {flagged(current.number) && <span><Flag size={14} fill="currentColor"/> Flagged</span>}
            </p>
            {q.sectionNumber && current.number>30 &&
              <p className="text-sm mb-3 text-muted">Printed as Q{q.sectionNumber} in Section {current.section}</p>}
            <Prompt q={q} interactive/>
            {!q.imageIncludesText && q.options &&
              <ol className="review-options">{Object.entries(q.options).map(([letter,text])=>{
                const picked=current.answer.includes(letter);
                const accepted=current.accepted.some(group=>group.split(", ").includes(letter));
                const status=accepted?"correct":picked&&current.outcome==="wrong"?"wrong":undefined;
                return <li key={letter} data-state={status}>
                  <b>{letter}</b><span>{text}</span>{picked && <small>Yours</small>}
                  {accepted && <Check aria-label="In accepted answer" size={17}/>}
                </li>;
              })}</ol>}
          </article>
          <ReviewNotes item={current} type={q.type} year={data.year}/>
        </div>
      </div>}
  </>;
}

function ReviewNotes({item,type,year}:{item:ReviewItem;type:string;year:number}) {
  const response=type==="MSQ"?[...item.answer].join(", "):item.answer;
  return <aside className="review-notes">
    <div data-state={item.outcome} className="review-verdict">
      <strong>{labels[item.outcome]}</strong>
      <b>{item.thirds>0?"+":""}{displayMarks(item.thirds/3)} / {item.marks}</b>
    </div>
    <dl>
      <div><dt>Your answer</dt><dd>{response || "No answer"}</dd></div>
      <div><dt>Accepted answer</dt><dd>{item.accepted.join(" or ")}</dd></div>
    </dl>
    <p>{reason(item,type)}</p>
    <h3><BookOpen size={17}/> Explanation</h3>
    {item.explanation ? <>
      <small>{item.status==="AI-generated"?"AI-generated · Awaiting review":item.status}</small>
      <p>{item.explanation}</p>
      {year===2020 && item.number===60 && <p className="mt-3 font-semibold">The normalization convention needs review. Scoring follows the key’s exact value of 60.</p>}
    </> : <p>A worked solution is pending for this question.</p>}
  </aside>;
}
