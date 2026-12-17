"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Send, Star } from "lucide-react";
import { categories } from "@/lib/insights";
import { Button } from "@/components/ui/button";

export function FeedbackForm(){
  const [category,pick]=useState(categories[0]);
  const [message,write]=useState("");
  const [rating,rate]=useState<number|null>(null);
  const [state,update]=useState<"ready"|"sending"|"sent">("ready");
  const [error,warn]=useState("");
  if(state==="sent")return <section className="community-card feedback-sent" role="status">
    <CheckCircle2 size={40}/><h2>Thanks for the feedback!</h2>
    <p>Your note was saved in the private inbox.</p>
    <div className="community-actions"><Button asChild><Link href="/">Back to Strata</Link></Button>
      <button onClick={()=>update("ready")}>Send another note</button></div>
  </section>;
  const sending=state==="sending";
  return <form className="community-card note-form" onSubmit={async e=>{
    e.preventDefault();
    if(sending)return;
    if(message.trim().length<5){warn("Please write at least five characters.");return;}
    const website=new FormData(e.currentTarget).get("website");
    update("sending");warn("");
    try{
      const res=await fetch("/api/feedback",{method:"POST",credentials:"omit",referrerPolicy:"no-referrer",
        headers:{"Content-Type":"application/json"},body:JSON.stringify({message,category,rating,website}),signal:AbortSignal.timeout(15000)});
      const body=await res.json();
      if(!res.ok || !body.ok){warn(body.error||"Unable to send your note.");update("ready");return;}
      write("");rate(null);pick(categories[0]);update("sent");
    }catch{warn("Could not confirm delivery. Check your connection and try again.");update("ready");}
  }}>
    <fieldset disabled={sending}>
      <label htmlFor="category">What’s this about?</label>
      <select id="category" value={category} onChange={e=>pick(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select>
      <div className="ratings" role="group" aria-label="Optional rating">
        <p>How was your experience? <small>Optional</small></p>
        {[1,2,3,4,5].map(n=><button key={n} type="button" aria-label={n+" out of 5"} aria-pressed={n===rating}
          onClick={()=>rate(n===rating?null:n)}><Star size={27} fill={n<=(rating??0)?"currentColor":"none"}/></button>)}
        {rating&&<span>{rating}/5</span>}
      </div>
      <label htmlFor="note">Your note</label>
      <textarea id="note" rows={5} maxLength={1500} minLength={5} required value={message} onChange={e=>write(e.target.value)}
        aria-describedby="note-hint" placeholder={category==="Question correction"?"Include the paper year, question number and what looks wrong.":category==="Technical issue"?"What did you try, and what happened?":"What worked well? What could be better?"}/>
      <div className="note-help" id="note-hint"><span>Leave out names and contact details.</span><span>{message.length}/1500</span></div>
      <input hidden tabIndex={-1} name="website" autoComplete="off" aria-hidden="true"/>
      {error&&<p className="community-error" role="alert">{error}</p>}
      <Button type="submit" className="w-full"><Send size={17}/>{sending?"Sending…":"Send feedback"}</Button>
    </fieldset>
  </form>;
}
