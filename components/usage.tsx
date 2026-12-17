"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { pages, type Metric } from "@/lib/insights";

const optOut="strata-analytics-off";
const counted="strata-tab-counted";
function blocked(){
  return navigator.doNotTrack==="1" || (navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl===true;
}
function enabled(){
  try{return !blocked() && localStorage.getItem(optOut)!=="1";}
  catch{return false;}
}

export function track(metric:Metric,bucket:string){
  if(!enabled())return;
  // Best effort only. An unavailable counter must never interrupt an exam.
  void fetch("/api/usage",{method:"POST",credentials:"omit",keepalive:true,
    referrerPolicy:"no-referrer",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({metric,bucket})}).catch(()=>{});
}

export function Usage(){
  const path=usePathname();
  const search=useSearchParams();
  const last=useRef<string|null>(null);
  useEffect(()=>{
    const location=path+"?"+search.toString();
    if(location===last.current)return;
    last.current=location;
    if(!Object.hasOwn(pages,path)||!enabled())return;
    track("page",path);
    try{
      if(!sessionStorage.getItem(counted)){
        sessionStorage.setItem(counted,"1");
        track("visit",window.matchMedia("(max-width: 760px)").matches?"compact":"wide");
      }
    }catch{ /* If tab storage is unavailable, skip the tab counter. */ }
  },[path,search]);
  return null;
}

export function AnalyticsPreference(){
  const [state,set]=useState<"loading"|"on"|"off"|"blocked"|"unavailable">("loading");
  useEffect(()=>{
    function sync(){
      try {set(blocked()?"blocked":localStorage.getItem(optOut)==="1"?"off":"on");}
      catch {set("unavailable");}
    }
    sync();
    window.addEventListener("storage",sync);
    return ()=>window.removeEventListener("storage",sync);
  },[]);
  return <div className="privacy-switch">
    <div><strong>Anonymous analytics</strong>
      <p role="status">{state==="loading"?"Checking preference…":state==="blocked"?"Off because your browser sends a privacy signal.":state==="unavailable"?"Browser storage is unavailable.":state==="on"?"On for this browser. You can switch it off at any time.":"Off for this browser. Tests and lessons still work."}</p>
    </div>
    <button aria-label="Anonymous analytics" role="switch" aria-checked={state==="on"} disabled={state!=="off"&&state!=="on"} onClick={()=>{
      try {
        if(state==="on"){localStorage.setItem(optOut,"1");set("off");}
        else {localStorage.removeItem(optOut);set("on");}
      }catch{set("unavailable");}
    }}><span/></button>
  </div>;
}
