"use client";

import { useEffect, useRef, useState } from "react";
import { BarChart3, CheckCheck, Inbox, LockKeyhole, LogOut, RefreshCw, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { daysEnding, inboxSize, labs, pages, type Count, type Dashboard as Report, type Metric, type Note } from "@/lib/insights";

const fmt=(n:number)=>n.toLocaleString("en-IN");
const dateLabel=(day:string)=>new Date(day).toLocaleDateString("en-IN",{month:"short",day:"numeric",timeZone:"UTC"});
const noAuth="Sign in with your owner key.";

function Analytics({data}:{data:Report}) {
  const [period,select]=useState(7);
  const [mode,change]=useState<"timed"|"practice">("timed");
  const days=daysEnding(data.today,period);
  const rows=data.counts.filter(c=>c.day>=days[0] && c.day<=data.today);
  function sum(metric:Metric,bucket?:string,list:Count[]=rows){
    return list.reduce((total,c)=>total+(c.metric===metric && (!bucket||bucket===c.bucket)?c.total:0),0);
  }
  const daily=days.map(day=>sum("page",undefined,rows.filter(c=>c.day===day)));
  const peak=Math.max(1,...daily);
  const papers=[...new Set(rows.filter(c=>c.metric.startsWith(mode+"-")).map(c=>c.bucket))].sort().reverse();
  const pageList=Object.entries(pages).map(([k,label])=>({label,n:sum("page",k)})).sort((a,b)=>b.n-a.n);
  const lessonList=Object.entries(labs).map(([k,label])=>({label,n:sum("lab-open",k),checks:sum("lab-check",k)})).sort((a,b)=>b.n-a.n);
  const items=[
    ["Tab visits",sum("visit")],["Page views",sum("page")],["Timed starts",sum("timed-start")],
    ["Timed finishes",sum("timed-finish")],["Lab opens",sum("lab-open")]
  ] as const;
  return <section>
    <div className="insight-row">
      <p>{dateLabel(days[0])} – {dateLabel(data.today)} · India time</p>
      <select aria-label="Date range" value={period} onChange={e=>select(Number(e.target.value))}>
        {[7,30,90].map(d=><option key={d} value={d}>Last {d} days</option>)}
      </select>
    </div>
    <div className="stat-grid">{items.map(([label,n])=><div key={label}><span>{label}</span><strong>{fmt(n)}</strong></div>)}</div>
    {!rows.length&&<p className="community-empty">No activity in this period yet. The first recorded page view will appear here.</p>}
    <div className="report-grid">
      <div className="community-card">
        <h2>Page views</h2>
        <div className="day-plot" role="img" aria-label={daily.map((v,i)=>dateLabel(days[i])+" "+v).join(", ")}>
          {daily.map((v,i)=><div key={days[i]} title={dateLabel(days[i])+" · "+v+" views"} style={{height:v?Math.max(3,v/peak*100)+"%":"2px",opacity:v?1:.18}}/>)}
        </div>
        <div className="insight-row"><small>{dateLabel(days[0])}</small><small>Peak · {fmt(Math.max(...daily))}</small><small>Today</small></div>
        <p className="report-hint">Visits by starting width · {fmt(sum("visit","compact"))} at 760 px or less · {fmt(sum("visit","wide"))} wider</p>
      </div>
      <div className="community-card">
        <h2>Popular pages</h2>
        {pageList.filter(c=>c.n).map(c=><div key={c.label} className="total-bar">
          <div className="insight-row"><span>{c.label}</span><b>{fmt(c.n)}</b></div>
          <div style={{width:100*c.n/pageList[0].n+"%"}}/>
        </div>)}
        {!sum("page")&&<p>No page views yet.</p>}
      </div>
      <div className="community-card">
        <div className="insight-row"><h2>Papers</h2><select aria-label="Test type" value={mode} onChange={e=>change(e.target.value as typeof mode)}>
          <option value="timed">Timed mock</option><option value="practice">Practice</option>
        </select></div>
        <table><thead><tr><th>Year</th><th>Starts</th><th>Finishes</th></tr></thead><tbody>
          {papers.map(year=><tr key={year}><td>{year}</td><td>{fmt(sum(`${mode}-start`,year))}</td><td>{fmt(sum(`${mode}-finish`,year))}</td></tr>)}
        </tbody></table>
        {!papers.length&&<p>No {mode} test activity yet.</p>}
        <p className="report-hint">Finishes count successfully scored submissions. A test can start and finish in different periods.</p>
      </div>
      <div className="community-card"><h2>Visual Lab</h2>
        <table><thead><tr><th>Lesson</th><th>Opens</th><th>Checks</th></tr></thead><tbody>
          {lessonList.map(r=><tr key={r.label}><td>{r.label}</td><td>{fmt(r.n)}</td><td>{fmt(r.checks)}</td></tr>)}
        </tbody></table>
        <p className="report-hint">Checks count the first quick-check response per lesson opening. Answers are never included.</p>
      </div>
    </div>
    <p className="report-hint">Each browser tab can count as a visit. Refreshing adds page views. These estimates may include your own visits.</p>
  </section>;
}

type Action={op:"login";key:string}|{op:"logout"}|{op:"review"|"delete";id:string;reviewed:boolean};
function Message({note,busy,act}:{note:Note;busy:boolean;act:(v:Action)=>void}){
  const [confirm,ask]=useState(false);
  return <article className="community-card owner-note">
    <div className="insight-row"><strong>{note.category}</strong><small>{dateLabel(note.day)} · {note.reviewed?"Reviewed":"New"}</small></div>
    {note.rating&&<span className="note-stars"><Star size={16} fill="currentColor"/> {note.rating} / 5</span>}
    <p>{note.message}</p>
    <div className="community-actions">
      <button disabled={busy} onClick={()=>act({op:"review",id:note.id,reviewed:!note.reviewed})}><CheckCheck size={16}/>{note.reviewed?"Mark as new":"Mark reviewed"}</button>
      {confirm?<><button disabled={busy} onClick={()=>ask(false)}>Cancel</button>
        <button disabled={busy} className="danger" onClick={()=>act({op:"delete",id:note.id,reviewed:false})}>Delete permanently</button></>:
        <button disabled={busy} className="danger" onClick={()=>ask(true)}><Trash2 size={15}/>Delete</button>}
    </div>
  </article>;
}

export function Dashboard(){
  const [data,show]=useState<Report|null>(null);
  const [feedback,view]=useState(false);
  const [offset,page]=useState(0);
  const [busy,wait]=useState(true);
  const [error,warn]=useState("");
  const token=useRef(0);
  async function load(action?:Action,next=0){
    const run=++token.current;
    wait(true);warn("");
    if(action?.op==="logout"){show(null);page(0);}
    try{
      if(action){
        const res=await fetch("/api/admin",{method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify(action),cache:"no-store"});
        if(!res.ok){
          if(res.status===401)show(null);
          warn(action.op==="login" && res.status===401?"Incorrect owner key.":(await res.json()).error);
          return;
        }
        if(action.op==="logout")return;
      }
      const res=await fetch("/api/admin?offset="+next,{cache:"no-store"});
      const body=await res.json();
      if(run!==token.current)return;
      if(res.status===401){show(null);if(action)warn(noAuth);return;}
      if(!res.ok){warn(body.error);return;}
      page(next);show(body);
    }catch{warn(action?.op==="logout"?"Could not confirm sign out. Clear site data before leaving a shared device.":"Connection failed. Please try again.");}
    finally{if(run===token.current)wait(false);}
  }
  useEffect(()=>{
    const sync=()=>view(location.hash==="#feedback");
    sync();
    window.addEventListener("hashchange",sync);
    void load();
    return ()=>{token.current++;window.removeEventListener("hashchange",sync);};
  },[]);
  useEffect(()=>{
    if(!data)return;
    const expire=setTimeout(()=>void load({op:"logout"}),15*60000);
    return ()=>clearTimeout(expire);
  },[data]);
  if(!data) return <form method="post" className="community-card owner-login" onSubmit={e=>{
    e.preventDefault();
    const form=e.currentTarget;
    const key=String(new FormData(form).get("ownerKey")).trim();
    form.reset();void load({op:"login",key});
  }}>
    <p className="kicker"><LockKeyhole size={16}/>Private · Strata</p>
    <h1>Owner <em>access</em></h1>
    <p>Sign in to see anonymous usage totals and student feedback.</p>
    <label htmlFor="ownerKey">Owner key</label>
    <input id="ownerKey" name="ownerKey" type="password" autoComplete="current-password" maxLength={256} required/>
    {error&&<p role="alert" className="community-error">{error}</p>}
    <Button className="w-full" disabled={busy} type="submit">{busy?"Checking access…":"Open dashboard"}</Button>
  </form>;
  return <>
    <div className="insight-row"><div>
      <p className="kicker">Private · {data.storage}</p>
      <h1>Owner <em>dashboard</em><span>.</span></h1></div>
      <div className="community-actions">
        <button disabled={busy} onClick={()=>load(undefined,offset)}><RefreshCw size={16}/>Refresh</button>
        <button disabled={busy} onClick={()=>load({op:"logout"})}><LogOut size={16}/>Sign out</button>
      </div>
    </div>
    <div className="report-tabs">
      <button aria-pressed={!feedback} onClick={()=>{view(false);history.replaceState(null,"","#analytics");}}><BarChart3 size={18}/>Analytics</button>
      <button aria-pressed={feedback} onClick={()=>{view(true);history.replaceState(null,"","#feedback");}}><Inbox size={18}/>Feedback {data.unread>0&&<b>{data.unread}</b>}</button>
    </div>
    {error&&<p role="alert" className="community-error">{error}</p>}
    {!feedback?<Analytics data={data}/>:<section>
      <div className="insight-row"><h2>Feedback inbox</h2><span>{data.unread} new · {data.total} total</span></div>
      {!data.total&&<p className="community-empty">No feedback yet. Notes sent through the feedback form will appear here.</p>}
      {data.notes.map(note=><Message key={note.id} note={note} busy={busy} act={a=>load(a,a.op==="delete"&&data.notes.length===1?Math.max(0,offset-inboxSize):offset)}/>)}
      {(offset>0||data.total>inboxSize)&&<div className="community-actions">
        <button disabled={busy||offset===0} onClick={()=>load(undefined,offset-inboxSize)}>Previous</button>
        <button disabled={busy||data.total<=offset+inboxSize} onClick={()=>load(undefined,offset+inboxSize)}>Next</button>
      </div>}
    </section>}
  </>;
}
