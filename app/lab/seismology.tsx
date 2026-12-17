import { useState } from "react";
import { CircleDot, RotateCcw } from "lucide-react";
import { Globe } from "./globe";
import { Choices, clamp, Heading, rad, Scene, Slider } from "./scene";
import { events, kmPerSecond, pSpeed, readings, sSpeed, stations } from "./models";

const loc=(degrees:number,r=151)=>[Math.sin(degrees*rad)*r,-Math.cos(degrees*rad)*r];
const point=(a:number,r=151)=>loc(a,r).join(" ");
const arc=(a:number,b:number,r=158)=>"M"+point(a,r)+" A"+r+" "+r+" 0 0 1 "+point(b,r);

function Cutaway({shear,distance}:{shear:boolean;distance:number}){
  const [sx,sy]=loc(distance,159);
  const end=shear?180:140;
  return <svg viewBox="-225 -193 450 386" aria-label="Earth section with body wave paths and orange surface shadows">
    <defs>
      <radialGradient id="mantle"><stop stopColor="#f8c880"/><stop offset=".75" stopColor="#bf7245"/><stop offset="1" stopColor="#975133"/></radialGradient>
      <radialGradient id="core"><stop stopColor="#fff2ac"/><stop offset="1" stopColor="#ee9c32"/></radialGradient>
    </defs>
    <circle r="152" fill="url(#mantle)" stroke="#134d46" strokeWidth="6"/>
    <circle r="132" fill="none" stroke="#efb56d" strokeWidth="14" opacity=".33"/>
    <circle r="83" fill="url(#core)" stroke="#754726" strokeWidth="2"/>
    <circle r="29" fill="#fff1bb" stroke="#bf7424"/>
    <g fill="none" strokeLinecap="round">
      {[1,-1].map(sign=><g key={sign} transform={"scale("+sign+" 1)"}>
        <path d={arc(103,end,161)} stroke="#e05e21" strokeWidth="10"/>
        {[35,70,103].map(d=>{
          const mid=151-68*(d/103)**2;
          return <path key={d} stroke="#fff4c2" strokeWidth="2.2" d={"M0 -151 Q"+point(d/2,2*mid-151*Math.cos(d*rad/2))+" "+point(d)}/>;
        })}
        <path d={"M0 -151 Q"+point(13,114)+" "+point(32,83)+" Q"+point(51,114)+" "+point(64)} stroke="#7eeaff" strokeWidth="2.5" strokeDasharray="5 4"/>
        {!shear && [140,158].map(d=><path key={d} stroke="#093b39" strokeWidth="2.4"
          d={"M0 -151 Q"+point(9,112)+" "+point(24,83)+" L"+point(d-24,83)+" Q"+point(d-9,112)+" "+point(d)}/>)}
      </g>)}
      {!shear && <path d="M0 -151V151" stroke="#093b39" strokeWidth="2"/>}
      <path className="lab-pulse" d={shear?"M0 -151 Q"+point(13,114)+" "+point(32,83)+" Q"+point(51,114)+" "+point(64):
        "M0 -151 Q"+point(9,112)+" "+point(24,83)+" L"+point(116,83)+" Q"+point(131,112)+" "+point(140)} stroke="white" strokeWidth="4"/>
    </g>
    <g fontSize="13" fontWeight="700" textAnchor="middle" fill="#183a31">
      <text y="-170">Source</text><circle cy="-151" r="6" fill="#ffcc47" stroke="#2b4431" strokeWidth="2"/>
      <text x="-185" y="48">103°</text><text x="185" y="48">103°</text>
      {!shear && <><text x="-124" y="143">140°</text><text x="124" y="143">140°</text></>}
      <text y="4" stroke="#fff1bb" paintOrder="stroke" strokeWidth="4">Solid</text>
      <text y="53" fill="#402e1a" stroke="#f9b958" paintOrder="stroke" strokeWidth="3">Liquid core</text>
      <text y="119" fill="#fff7e3" stroke="#964c24" paintOrder="stroke" strokeWidth="3">Mantle</text>
    </g>
    <circle cx={sx} cy={sy} r="7" fill="white" stroke="#10372d" strokeWidth="3"/>
  </svg>;
}

export function Waves(){
  const [mode,setMode]=useState(0);
  const [view,setView]=useState(0);
  const [distance,move]=useState(120);
  const end=mode?180:140;
  const blocked=distance>=103 && (mode===1||distance<140);
  return <div className="lab-grid">
    {!view?<div className="lab-scene seismic">
      <div className="scene-title"><strong>{mode?"S":"P"} waves</strong><span>Earth section</span></div>
      <Cutaway shear={!!mode} distance={distance}/>
      <div className="seismic-key"><span>Shadow</span><span>Reflected</span>{!mode&&<span>Core path</span>}</div>
    </div>:<Scene custom initial={[57,20]} title="Earth" subtitle="Orange · shadow zone">
      {(_,yaw,pitch)=><Globe yaw={yaw} pitch={pitch} limit={end} distance={distance}/>}
    </Scene>}
    <div className="lab-panel">
      <Heading subject="Seismology" title="Seismic waves">Follow the rays through Earth, then rotate the globe to see where the waves go missing.</Heading>
      <div className="lab-pair"><Choices label="Wave type" values={["P wave","S wave"]} index={mode} onChange={setMode}/>
        <Choices label="Earth view" values={["Section","Globe"]} index={view} onChange={setView}/></div>
      <Slider label="Station distance from source" value={distance} unit="°" max={180} min={1} set={move}/>
      <div className="lab-result" aria-live="polite">
        <h3>{distance}° · {blocked?"In shadow":distance>=140?"Core-transmitted P":"Direct arrival"}</h3>
        <p>{mode?"The liquid outer core cannot carry shear waves. The direct S shadow extends from about 103° to 180°.":"P waves slow and bend as they enter the liquid outer core. This leaves a shadow from about 103° to 140°."}</p>
      </div>
      <details className="lab-more"><summary>Reflection and refraction</summary>
        <p>Reflection sends energy back into the mantle at the core boundary. Refraction changes direction as a transmitted wave changes speed. Dashed rays show reflection in the section.</p>
        <p>The white dot is the station. Rays illustrate typical paths for a shallow source. Boundaries are approximate. Converted and diffracted phases can still appear in a shadow zone.</p>
      </details>
    </div>
  </div>;
}

const colors=["#17594c","#ac4b20","#5155ab"];
const fronts=[
  {speed:pSpeed,color:"#006359"},
  {speed:sSpeed,color:"#c15113"}
];
const playbackRate=20, reach=300;

function Wavefronts({event}:{event:number}) {
  const [x,y]=events[event];
  return <g pointerEvents="none" aria-hidden="true">
    {fronts.map(({speed,color})=><g key={speed} stroke={color} fill="none" strokeWidth="5">
      <g transform={"translate("+x+" "+y+")"}>
        <circle className="wavefront" r={reach} vectorEffect="non-scaling-stroke" strokeWidth="2.5"
          style={{animationDuration:reach/(speed*playbackRate)+"s"}}/>
      </g>
      {stations.map(([cx,cy],i)=><g key={i} transform={"translate("+cx+" "+cy+")"}>
        <circle className="station-arrival" r="24" style={{animationDelay:Math.hypot(cx-x,cy-y)/(speed*playbackRate)+"s"}}/>
      </g>)}
    </g>)}
    <g transform={"translate("+x+" "+y+")"}>
      <circle className="quake-origin" r="19" fill="#ee932a" stroke="#a74c0a" strokeWidth="3"/>
    </g>
  </g>;
}

type Pin=[number,number];
export function Epicenter(){
  const [event,select]=useState(0);
  const [radii,draw]=useState([0,0,0]);
  const [pin,mark]=useState<Pin|null>(null);
  const [reveal,show]=useState(false);
  const [replay,again]=useState(0);
  const data=readings(event),[x,y]=events[event];
  const ready=radii.every(r=>r>0);
  const fit=radii.every((r,i)=>r===Math.round(data[i].distance));
  const solved=fit && pin && Math.hypot(pin[0]-x,pin[1]-y)<13;
  function reset(next:number){select(next);draw([0,0,0]);mark(null);show(false);}
  function radius(i:number,r:number){
    draw(radii.map((v,k)=>k===i?r:v));show(false);mark(null);
  }
  function place(a:number,b:number){
    if(ready)mark([clamp(a,-300,300),clamp(b,-280,280)]);
  }
  return <div className="lab-grid">
    <div className="lab-scene epicenter">
      <div className="scene-title"><strong>Survey {event+1}</strong>
        {fit?<span className="arrival-key"><b>P wave</b><b>S wave</b>20×</span>:<span>Local map · north up</span>}
      </div>
      <div className="scene-tools">
        {fit&&<button className="replay-quake" onClick={()=>again(n=>n+1)}>Replay waves</button>}
        <button aria-label="Reset map" onClick={()=>reset(event)}><RotateCcw size={17}/></button>
      </div>
      <svg viewBox="-360 -330 720 705" tabIndex={0} role="group" aria-label="Mark epicenter on map. Use arrow keys to move your pin after drawing circles."
        onClick={e=>{
          const map=e.currentTarget,ctm=map.getScreenCTM();
          if(!ctm)return;
          const v=new DOMPoint(e.clientX,e.clientY).matrixTransform(ctm.inverse());
          place(v.x,v.y);
        }}
        onKeyDown={e=>{
          if(!["ArrowRight","ArrowLeft","ArrowUp","ArrowDown"].includes(e.key))return;
          e.preventDefault();const [a,b]=pin??[0,0];
          place(a+(e.key==="ArrowRight"?4:e.key==="ArrowLeft"?-4:0),b+(e.key==="ArrowDown"?4:e.key==="ArrowUp"?-4:0));
        }}>
        <defs><pattern id="survey-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 40V0H40" stroke="#255331" fill="none" opacity=".22"/></pattern></defs>
        <rect x="-360" y="-330" width="720" height="705" fill="url(#survey-grid)"/>
        {stations.map(([cx,cy],i)=><circle key={i} cx={cx} cy={cy} r={radii[i]} fill={colors[i]} fillOpacity=".06" stroke={colors[i]} strokeWidth="3.5"/>)}
        {stations.map(([cx,cy],i)=><g key={i} transform={"translate("+cx+" "+cy+") scale(1.65)"}>
          <circle r="13" fill={colors[i]}/><text y="5" fontSize="15" fill="white" textAnchor="middle" fontWeight="bold">{"ABC"[i]}</text>
        </g>)}
        {fit && <Wavefronts key={replay} event={event}/>}
        {pin&&<g transform={"translate("+pin.join(" ")+")"}><circle r="8" fill="#fff" stroke="#14382e" strokeWidth="2"/><circle r="4" fill="#14382e"/></g>}
        {(solved||reveal)&&<g transform={"translate("+x+" "+y+") scale(1.55)"}>
          <circle r="10" fill="#ffba45" stroke="#803609" strokeWidth="2"/><text y="-17" textAnchor="middle" fontWeight="700" stroke="#fff" strokeWidth="4" paintOrder="stroke" fill="#173f35">Epicenter</text>
        </g>}
        <path d="M-294 267v8h80v-8" stroke="#173f35" strokeWidth="3" fill="none"/>
        <text x="-254" y="257" fill="#173f35" fontSize="23" textAnchor="middle">80 km</text>
      </svg>
      <span className="drag-hint"><CircleDot size={15}/>{solved||reveal?"Epicenter located":ready?"Tap the intersection":"Draw three distance circles"}</span>
    </div>
    <div className="lab-panel">
      <Heading subject="Seismology" title="Find the epicenter">Multiply each S–P delay by 8.4 km/s. Draw the three circles, then tap their common intersection.</Heading>
      <div className="lab-stations">{data.map(({delay,distance},i)=>
        <div key={i}><Slider label={"ABC"[i]+" · "+delay.toFixed(2)+" s"} value={radii[i]} max={220} unit=" km" set={r=>radius(i,r)}/>
          <button onClick={()=>radius(i,Math.round(distance))}>Draw {"ABC"[i]}</button></div>)}</div>
      <div className="lab-result" aria-live="polite">
        <h3>{solved?"You found it!":reveal?"Solution":!ready?radii.filter(Boolean).length+" of 3 circles":!fit?"Check your distances":pin?"Try a little closer":"Where do they meet?"}</h3>
        <p>{solved||reveal?"The epicenter is "+(x===0&&y===0?"at the map center.":Math.abs(x)+" km "+(x>0?"east":"west")+" and "+y+" km south of center."):fit?"The green P wave reaches each station before the orange S wave. Watch how the gap grows with distance.":"Two circles can intersect twice. The third station resolves the ambiguity."}</p>
      </div>
      <div className="lab-choices">
        <button onClick={()=>{draw(data.map(v=>Math.round(v.distance)));mark(null);show(true);again(n=>n+1);}}>Show solution</button>
        <button onClick={()=>reset((event+1)%events.length)}>New event →</button>
      </div>
      <details className="lab-more"><summary>Why 8.4 km/s?</summary>
        <p>Assume a shallow event, a flat map and uniform speeds of 6 km/s for P and 3.5 km/s for S. Distance = time gap ÷ (1/3.5 − 1/6) ≈ time gap × {kmPerSecond.toFixed(1)}. Delays are rounded. Real events need travel-time models and depth corrections.</p>
      </details>
    </div>
  </div>;
}
