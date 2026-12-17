"use client";

import { Activity } from "lucide-react";
import { useEffect, useState } from "react";

export function reducedMotion() {
  const choice = document.documentElement.dataset.motion;
  return choice === "off" || (choice !== "on" && matchMedia("(prefers-reduced-motion: reduce)").matches);
}

export function MotionPreference() {
  const [choice, setChoice] = useState("system");
  useEffect(() => {
    setChoice(document.documentElement.dataset.motion || "system");
  }, []);
  function select(value: string) {
    document.documentElement.dataset.motion = value;
    setChoice(value);
    try { localStorage.setItem("strata-motion", value); } catch { /* Current visit only. */ }
  }
  return <label className="flex items-center gap-2 font-medium">
    <Activity size={16} aria-hidden="true"/> Motion
    <select aria-label="Motion preference" value={choice} onChange={event => select(event.target.value)}
      className="bg-surface border border-line rounded-lg px-2 py-1.5">
      <option value="system">Device setting</option>
      <option value="on">On</option>
      <option value="off">Off</option>
    </select>
  </label>;
}
