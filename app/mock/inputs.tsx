"use client";

import { Check, Delete, Minus, Plus } from "lucide-react";

import { isAnswered } from "@/lib/grading";
import type { PreviewQuestions } from "@/lib/paper";

type Input = { value: string; change: (s: string) => void };

export function Answers({q, value, change}: Input & {q: PreviewQuestions[number]}) {
  if (q.type === "NAT") return <NumberPad value={value} change={change}/>;
  const multiple = q.type === "MSQ";
  return <fieldset className="answer-set" data-scan={!!q.imageIncludesText}>
    <legend>{multiple ? "Select all that apply" : "Choose one answer"}</legend>
    {Object.entries(q.options!).map(([letter, text]) => {
      const on = value.includes(letter);
      return <label className="choice" key={letter} data-on={on}>
        <input type={multiple ? "checkbox" : "radio"} name={q.id} checked={on}
          onChange={() => change(!multiple ? letter : on ? value.replace(letter, "") :
            [...value, letter].sort().join(""))} />
        <span className="choice-letter">{letter}</span>
        {!q.imageIncludesText && <span className="grow">{text}</span>}
        <span aria-hidden="true" className={multiple ? "indicator square" : "indicator"}>
          {on && <Check size={14} strokeWidth={3}/>}
        </span>
      </label>;
    })}
  </fieldset>;
}

function NumberPad({value, change}: Input) {
  function enter(s: string) {
    const next = s.replace("−","-").replace(",",".");
    if (/^-?\d*\.?\d*$/.test(next) && next.length <= 24) change(next);
  }
  return <div className="nat">
    <label className="text-sm text-muted font-semibold" htmlFor="nat-value">Enter a numerical answer</label>
    <div className="flex gap-1 items-center rounded-xl border border-outline bg-surface p-1 mt-2 mb-3 focus-within:border-accent">
      <input id="nat-value" inputMode="decimal" autoComplete="off" value={value}
        placeholder="Your answer" onChange={e => enter(e.target.value)}
        className="px-3 w-full min-w-0 outline-none! text-xl font-semibold tabular-nums"/>
      <button className="p-3" aria-label="Delete last digit" onClick={() => enter(value.slice(0,-1))}><Delete size={20}/></button>
    </div>
    <div className="key-grid grid-cols-3">
      {["7","8","9","4","5","6","1","2","3","±","0","."].map(k =>
        <button key={k} onClick={() => enter(k === "±" ? value.startsWith("-") ? value.slice(1) : "-" + value : value + k)}
          aria-label={k === "±" ? "Toggle negative sign" : k}>{k}</button>)}
    </div>
    {value && !isAnswered("NAT",value) && <p className="text-sm mt-2" role="alert">Incomplete numbers count as skipped.</p>}
  </div>;
}

export type Calc = { display: string; left?: number; op?: string; fresh?: boolean; pending?: boolean };
function format(n: number) {
  return Number.isFinite(n) ? String(Number(n.toPrecision(12))) : "Error";
}
function evaluate(a: number, b: number, op: string) {
  switch(op) {
    case "+": return a + b;
    case "−": return a - b;
    case "×": return a * b;
    case "÷": return a / b;
    case "xʸ": return a ** b;
    default: return b;
  }
}

export function Calculator({state, set}: {state:Calc; set:(s:Calc)=>void}) {
  const {display,left,op,fresh} = state;
  function press(k:string) {
    const n = Number(display);
    if (k === "AC") return set({display:"0"});
    if (/^[0-9.]$/.test(k)) {
      const base = fresh || display === "Error" ? "0" : display;
      if ((k === "." && base.includes(".")) || base.length >= 15) return;
      return set({...state, pending:false,fresh:false, display:base === "0" && k !== "." ? k : base+k});
    }
    if (display === "Error") return;
    if (k === "⌫") return set({...state, display: fresh || display.includes("e") || display.slice(0,-1)==="-" ? "0" : display.slice(0,-1) || "0", pending:false,fresh:false});
    const deg = n * Math.PI / 180;
    const unary: Record<string,number> = {"√":Math.sqrt(n),"±":-n,"log":Math.log10(n),"sin":Math.sin(deg),
      "cos":Math.cos(deg),"tan":Math.tan(deg),"π":Math.PI,"ln":Math.log(n)};
    if (k in unary) return set({...state, display:format(unary[k]),pending:false,fresh:true});
    const result = op && left !== undefined && (!state.pending || k === "=") ? evaluate(left,n,op) : n;
    const output = format(result);
    set({display:output, fresh:true, ...((k === "=" || output === "Error") ? {} : {op:k,left:result,pending:true})});
  }
  return <>
    <div className="calc-output">
      <div className="text-xs text-muted">DEG · {op ? String(left) + " " + op : "Sequential operations"}</div>
      <output className="text-2xl font-semibold tabular-nums break-all">{display}</output>
    </div>
    <div className="key-grid grid-cols-4">
      {["sin","cos","tan","π","log","ln","√","xʸ","AC","⌫","±","÷","7","8","9","×","4","5","6","−","1","2","3","+","0",".","="].map(k =>
        <button key={k} data-op={!/^[0-9.]$/.test(k)} className={k === "=" ? "col-span-2" : ""}
          onClick={() => press(k)}>{k==="+"?<Plus size={18} aria-label="Plus"/>:k==="−"?<Minus size={18} aria-label="Minus"/>:k}</button>)}
    </div>
  </>;
}
