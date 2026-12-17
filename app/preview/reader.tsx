"use client";

import { Prompt } from "@/components/prompt";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { PreviewQuestions } from "@/lib/paper";

export function QuestionReader({ questions, topic, year }: {
  questions: PreviewQuestions; topic?: string; year?: number;
}) {
  const back = topic ? (year ? "/topics?year=" + year : "/topics") : "/tests";
  const [index, setIndex] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  const q = questions[index];
  function go(i: number) {
    setIndex(i);
    top.current?.scrollIntoView({block: "start"});
  }
  return <div ref={top} className="wrap subpage max-w-3xl!">
    <Link className="inline-flex gap-2 items-center font-semibold text-accent hover:underline" href={back}>
      <ArrowLeft size={17}/>{topic ? "Topic Practice" : "Mock Tests"}
    </Link>
    {year && year >= 2015 && !topic && <Button className="float-right" size="sm" asChild>
      <Link href={"/mock?year=" + year}>Start mock <ArrowRight size={16}/></Link>
    </Button>}
    <div className="clear-both pt-5 flex items-center justify-between gap-3 flex-wrap">
      <h1 className="heading">{topic ?? (year + (year && year < 2015 ? " practice" : " paper preview"))}</h1>
      <select aria-label="Jump to question" value={index} onChange={e => go(Number(e.target.value))}
        className="p-2 rounded-lg border border-outline bg-surface font-medium">
        {questions.map((item, i) => <option key={item.id} value={i}>{!year && item.year + " · "}Question {item.questionNumber}</option>)}
      </select>
    </div>
    <progress aria-label="Preview position" max={questions.length} value={index + 1} className="w-full h-1.5 mt-6 accent-accent"/>
    <article className="py-6" aria-live="polite" aria-atomic="true">
      <p className="kicker">{q.year} · Q{q.questionNumber} · {q.type} · {q.marks} {q.marks === 1 ? "mark" : "marks"}</p>
      {q.sectionNumber && q.sectionNumber !== q.questionNumber && (
        <p className="mb-3 text-sm text-muted">Printed as Q{q.sectionNumber} in section {q.type === "MSQ" ? "B" : "C"}.</p>
      )}
      <Prompt q={q}/>
    </article>
    <div className="flex justify-between items-center gap-2">
      <Button size="sm" variant="outline" disabled={!index} onClick={() => go(index - 1)}><ArrowLeft size={16}/> Previous</Button>
      <span className="text-sm text-muted">{index + 1} / {questions.length}</span>
      {index < questions.length - 1
        ? <Button size="sm" onClick={() => go(index + 1)}>Next <ArrowRight size={16}/></Button>
        : <Button size="sm" asChild><Link href={back}>Done</Link></Button>}
    </div>
  </div>;
}
