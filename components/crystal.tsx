"use client";

import { useState, type PointerEvent } from "react";
import { RefreshCw } from "lucide-react";
import { reducedMotion } from "./motion-preference";

const specimens = [
  { name:"Amethyst", shades:["#f5e8ff","#dcc2ff","#ab88e3","#7951b3","#49336f"] },
  { name:"Citrine", shades:["#fff9d9","#ffe098","#ffb955","#c9772d","#8a461e"] },
  { name:"Rock crystal", shades:["#ffffff","#dcf9ff","#aae0e8","#68a4b6","#395d79"] },
];

export function Crystal() {
  const [index, change] = useState(0);
  const {name, shades:c} = specimens[index];
  function tilt(event:PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "mouse" || reducedMotion()) return;
    const rect=event.currentTarget.getBoundingClientRect();
    const x=(event.clientX-rect.left)/rect.width - .5;
    const y=(event.clientY-rect.top)/rect.height - .5;
    event.currentTarget.style.setProperty("--tilt", "rotateY("+x*37+"deg) rotateX("+(-y*32)+"deg)");
  }
  return <button type="button" className="crystal" aria-label={"Change crystal. Showing "+name}
    onClick={()=>change((index+1)%specimens.length)} onPointerMove={tilt}
    onPointerLeave={e=>e.currentTarget.style.removeProperty("--tilt")}>
    <svg viewBox="0 0 160 160" aria-hidden="true">
      <circle cx="80" cy="80" r="75" fill="#10392f" stroke="#efc07a" strokeOpacity=".46"/>
      <circle cx="80" cy="80" r="69" strokeWidth="4" strokeDasharray=".85 5.17" stroke="#efc07a" fill="none" opacity=".6"/>
      <circle cx="80" cy="80" r="61" fill="#215448" stroke="#efc07a" strokeOpacity=".24"/>
      <ellipse cx="80" cy="122" rx="34" ry="6" fill="#0a2c25" opacity=".72"/>
      <g className="crystal-gems" key={name}>
        {["translate(76 119) rotate(-32) scale(.74)", "translate(84 120) rotate(33) scale(.7)",
          "translate(77 119) rotate(6)", "translate(82 123) rotate(-17) scale(.52)",
          "translate(93 121) rotate(35) scale(.39)"].map(transform=>
          <g key={transform} transform={transform} stroke="#f6f6ff" strokeOpacity=".32" strokeWidth=".7">
            <path d="M-20 -60 0 -93 21 -61 20 -5 2 0 -18 -4Z" fill={c[3]}/>
            <path d="M-20 -60 0 -93 -5 -53Z" fill={c[0]}/>
            <path d="M-5 -53 0 -93 13 -66Z" fill={c[1]}/>
            <path d="M13 -66 0 -93 21 -61Z" fill={c[2]}/>
            <path d="M-20 -60 -5 -53 -4 -1 -18 -4Z" fill={c[2]}/>
            <path d="M-5 -53 13 -66 13 -3 -4 -1Z" fill={c[3]}/>
            <path d="M13 -66 21 -61 20 -5 13 -3Z" fill={c[4]}/>
            <path d="M-5 -53 12 -64 -4 -17Z" fill={c[1]} opacity=".35"/>
            <path d="M-19 -28 13 -43 13 -37 -18 -21Z" stroke="none" fill={c[0]} opacity=".23"/>
          </g>)}
      </g>
      <g fill="#ffe7ae" className="glint">
        <path d="M48 34q1 10 9 11-8 1-9 11-1-10-9-11 8-1 9-11M115 42q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8"/>
      </g>
    </svg>
    <span aria-live="polite">{name} <RefreshCw size={12}/></span>
  </button>;
}
