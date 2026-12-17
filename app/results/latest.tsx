"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChartNoAxesColumn, ArrowUpRight } from "lucide-react";
import type { Attempt } from "@/lib/attempt";
import type { PreviewQuestions } from "@/lib/paper";
import type { Result } from "@/lib/grading";

export type Submission = {year:number; attempt:Attempt; result:Result; questions:PreviewQuestions};
const key = "strata-latest-result-v1";

export function saveResult(data: Submission) {
  try {
    sessionStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch { return false; }
}

export function useLatestResult() {
  const [data,set] = useState<Submission|null>();
  useEffect(()=>{
    try {
      const last = JSON.parse(sessionStorage.getItem(key) || "null");
      if (last?.attempt?.stopped && last.questions?.length === 60 && last.result?.review?.length === 60) {
        set(last);
        return;
      }
    } catch { /* The browser may block storage. */ }
    set(null);
  },[]);
  return data;
}

export function LatestResultLink() {
  const last = useLatestResult();
  if (!last) return null;
  return <Link href="/results" className="mt-5 inline-flex items-center gap-2 text-accent font-semibold hover:underline">
    <ChartNoAxesColumn size={18}/> Latest result · JAM {last.year}<ArrowUpRight size={16}/>
  </Link>;
}
