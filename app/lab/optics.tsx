import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Choices, Heading, path, rad, range, Scene, Slider, Stats, type Project, type Vec } from "./scene";
import { classify, displayRadii, fieldDescription, fieldExample, fields, optics, section, type Field } from "./models";

function Indicatrix({project:p,indices,angle}:{project:Project;indices:number[];angle:number}){
  const [a,b,c]=indices,t=angle*rad;
  const {r}=section(indices,angle);
  const ring=(fn:(cos:number,sin:number)=>Vec)=>path(range(85).map(i=>{
    const w=i*Math.PI/42;
    return p(fn(Math.cos(w),Math.sin(w)));
  }));
  // A surface normal pointing towards the viewer has negative camera depth.
  // Hide the rear mesh so the far side does not flatten the silhouette.
  function visible(fn:(cos:number,sin:number)=>Vec) {
    let drawing=false;
    return range(101).map(i=>{
      const w=i*Math.PI/50;
      const [x,y,z]=fn(Math.cos(w),Math.sin(w));
      if(p([x/a**2,y/b**2,z/c**2])[2]>0){drawing=false;return "";}
      const prefix=drawing?"L":"M";
      drawing=true;
      return prefix+path([p([x,y,z])]);
    }).join("");
  }
  const curves=[
    ...range(12).map(i=>{const u=i*Math.PI/12;return visible((x,y)=>[a*x*Math.cos(u),b*x*Math.sin(u),c*y]);}),
    ...range(11).map(i=>{const u=(i-5)*Math.PI/12;return visible((x,y)=>[a*x*Math.cos(u),b*y*Math.cos(u),c*Math.sin(u)]);})
  ];
  const normal=p([2*Math.sin(t),0,2*Math.cos(t)]);
  const slice=ring((x,y)=>[r*x*Math.cos(t),b*y,-r*x*Math.sin(t)]);
  const basis:Vec[]=[[a,0,0],[0,b,0],[0,0,c]];
  // Projected ellipsoid silhouette from the two eigenvalues of B Bᵀ.
  const v=basis.map(p);
  const dot=(i:number,j:number)=>v.reduce((s,u)=>s+u[i]*u[j],0);
  const xx=dot(0,0),yy=dot(1,1),xy=dot(0,1);
  const d=Math.hypot(xx-yy,2*xy);
  return <>
    <defs>
      <radialGradient id="lens" cx="32%" cy="23%" r="82%">
        <stop stopColor="#f3fffc"/><stop offset=".32" stopColor="#85e1ce"/><stop offset=".81" stopColor="#1b877f"/><stop offset="1" stopColor="#083e44"/>
      </radialGradient>
      <radialGradient id="lens-shadow"><stop stopColor="#0b5340" stopOpacity=".22"/><stop offset="1" stopColor="#0b5340" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cy="169" rx="133" ry="16" fill="url(#lens-shadow)"/>
    <g transform="scale(80)">
      <ellipse rx={Math.sqrt((xx+yy+d)/2)} ry={Math.sqrt((xx+yy-d)/2)} transform={"rotate("+Math.atan2(2*xy,xx-yy)/rad/2+")"} fill="url(#lens)" stroke="#1b6159" strokeWidth=".015" opacity=".93"/>
      {curves.map((d,i)=><path key={i} d={d} stroke="#104f4c" strokeWidth=".009" opacity=".48" fill="none"/>)}
      <polygon points={slice} stroke="#fff6c1" fill="#ffc055" fillOpacity=".38" strokeWidth=".055"/>
      <polygon points={slice} stroke="#aa500c" fill="none" strokeWidth=".022"/>
      {v.map(([x,y],i)=><g key={i}>
        <line x1={-x*1.12} y1={-y*1.12} x2={x*1.12} y2={y*1.12} stroke="#123c38" strokeDasharray=".04 .045" strokeWidth=".016"/>
        {Math.hypot(x,y)>.23 && <text x={x*1.21} y={y*1.21+.07} fontWeight="700" fontSize=".22" textAnchor="middle" stroke="#fff9e9" strokeWidth=".06" paintOrder="stroke" fill="#163932">{"XYZ"[i]}</text>}
      </g>)}
      <line x2={normal[0]} y2={normal[1]} stroke="#963909" strokeWidth=".035"/>
      <circle cx={normal[0]} cy={normal[1]} r=".068" fill="#c75a19" stroke="white" strokeWidth=".02"/>
      <circle r=".045" fill="#fff"/>
    </g>
  </>;
}

export function Optics(){
  const [i,set]=useState(0);
  const [angle,change]=useState(50);
  const [scale,setScale]=useState(0);
  const {name,indices,kind}=optics[i];
  const radii=displayRadii(indices,scale===0);
  const [a,b,c]=indices;
  const {r,delta,optic}=section(indices,angle);
  return <div className="lab-grid">
    <Scene title={name} subtitle={kind} initial={[30,12]}
      caption={a===c?"Sphere":scale?"True scale":"Shape exaggerated"}>
      {p=><Indicatrix project={p} indices={radii} angle={angle}/>}
    </Scene>
    <div className="lab-panel">
      <Heading subject="Optical mineralogy" title="Optical indicatrix">Each radius represents a refractive index. Turn the orange wave normal to see the section perpendicular to it.</Heading>
      <Choices label="Optical material" values={optics.map(v=>v.name)} index={i} onChange={set}/>
      <Choices label="Indicatrix scale" values={["Enhanced shape","True scale"]} index={scale} onChange={setScale}/>
      <p className="lab-fine optic-shape">{a===c?"Equal indices give a sphere.":a!==b?"Three different indices give three unequal axes.":a>c?"The shorter Z axis flattens the ellipsoid.":"The longer Z axis stretches the ellipsoid."} {!scale&&a!==c?"Only the drawing is exaggerated.":"The drawing uses the measured proportions."}</p>
      <Stats data={[["X index",a.toFixed(3)],["Y index",b.toFixed(3)],["Z index",c.toFixed(3)]]}/>
      <Slider label="Angle from Z in the XZ plane" value={+angle.toFixed(2)} set={change} max={90} step={.01} unit="°"/>
      <div className="lab-result">
        <h3>Section Δn = {delta.toFixed(5)}</h3>
        <p>Principal radii in this section are {r.toFixed(5)} and {b.toFixed(5)}. {delta<.0000001?"The section is circular. Light sees one index.":"The difference is the birefringence for this direction."}</p>
      </div>
      {a!==c?<button className="lab-link" onClick={()=>change(optic)}>Align with {a===b?"the optic axis":"one of two optic axes"} →</button>:<p className="lab-fine">Ideal glass has the same index in every direction.</p>}
      <details className="lab-more"><summary>Reading the model</summary>
        <p>Refractive index n = c/v compares light speed in vacuum with phase speed in the material. The calculations always use the listed visible-light indices. At true scale, small differences can look almost spherical.</p>
        <p>For uniaxial minerals, X and Y show nω and Z shows nε. For gypsum, X, Y and Z show α, β and γ. Rotating the view does not change the section.</p>
      </details>
    </div>
  </div>;
}

type Plot=NonNullable<ReturnType<typeof classify>>;
function Diagram({plot,project:p,m}:{plot:Plot|null;project:Project;m:number}) {
  const xy=(h:number,x:number,z=0):Vec=>p([(x-50)*2.12*(1-Math.abs(h)/100),h*1.836,z]);
  const tips=[xy(100,50),xy(0,0),xy(0,100),xy(-100,50)];
  const apex=p([0,0,181]);
  const foot=plot && xy(plot.h,plot.x);
  const whole=foot && foot.map((v,i)=>v+(apex[i]-v)*m/100);
  const corners=m>0?[...tips,apex]:tips;
  const xs=corners.map(v=>v[0]),ys=corners.map(v=>v[1]);
  const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
  const zoom=Math.min(1.45,420/(Math.max(...xs)-Math.min(...xs)+32),376/(Math.max(...ys)-Math.min(...ys)+34));
  return <g transform={"scale("+zoom+") translate("+(-cx)+" "+(-cy)+")"}>
    {range(12).map(i=><polygon key={i} points={path([xy(100,0,i-12),xy(0,0,i-12),xy(-100,0,i-12),xy(0,100,i-12)])} fill="#465c4c" stroke="#335246"/>)}
    {fields.map(f=>{
      const {left:l,right:r,top:t,bottom:b,code}=f;
      const [cx,cy]=xy((t+b)/2,(l+r)/2);
      const active=plot?.matches.includes(f);
      const colors=t>20?["#e79576","#ffbd98","#f3b87a","#f4d799","#f9e8af"]:t>0?["#dac1e4","#d69b9e","#e7bfbd","#d9c9be","#bac4cf"]:["#56ac9e","#88d3ad","#c5e1aa","#94c2ce","#9baed2"];
      return <g key={code} data-region={code}>
        <title>{code+" · "+f.label}</title>
        <polygon points={path([xy(b,l),xy(b,r),xy(t,r),xy(t,l)])} fill={active?"#115843":colors[[0,10,35,65,90].indexOf(l)]??"#adc5dd"} stroke="#53675e" strokeWidth=".8"/>
        {(t-b)>10 && Math.abs(t+b)<170 && <text x={cx} y={cy+3} textAnchor="middle" fontSize="9" fill={active?"#fff":"#213e34"}>{code}</text>}
      </g>;
    })}
    <g pointerEvents="none">
    {m>0 && tips.map(([x,y],i)=><line key={i} x1={x} y1={y} x2={apex[0]} y2={apex[1]} stroke="#163f32" opacity=".65" strokeDasharray="4 4"/>)}
    {corners.map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="11" fill="#163f32"/><text x={x} y={y+5} fontSize="14" fontWeight="bold" fill="white" textAnchor="middle">{"QAPFM"[i]}</text></g>)}
    {m>0 && foot && whole && <g>
      <line x1={foot[0]} y1={foot[1]} x2={apex[0]} y2={apex[1]} stroke="#153732" strokeWidth="2"/>
      <circle cx={whole[0]} cy={whole[1]} r="7" fill="#193d36" stroke="white" strokeWidth="2"/>
    </g>}
    {plot && <g transform={"translate("+xy(plot.h,plot.x).slice(0,2).join(" ")+")"}>
      <circle r="7" fill="#fff" stroke="#202e24" strokeWidth="1.5"/><circle r="4.5" fill="#dd631b"/>
    </g>}
    </g>
  </g>;
}

function FieldGuide({plot,choose}:{plot:Plot|null;choose:(field:Field)=>void}){
  const current=plot?.matches.length===1?plot.matches[0]:null;
  function step(delta:number){
    const i=current?fields.indexOf(current):delta===1?-1:0;
    choose(fields[(i+delta+fields.length)%fields.length]);
  }
  return <div className="field-guide">
    <label htmlFor="qapf-field">Field guide · {fields.length} fields</label>
    <div>
      <button aria-label="Previous field" onClick={()=>step(-1)}><ChevronLeft size={18}/></button>
      <select id="qapf-field" value={current?.code??""} onChange={e=>{
        const field=fields.find(f=>f.code===e.target.value);
        if(field)choose(field);
      }}>
        <option value="" disabled>{plot?"Field boundary":"Select a rock"}</option>
        {fields.map(f=><option key={f.code} value={f.code}>{f.code} · {f.label}</option>)}
      </select>
      <button aria-label="Next field" onClick={()=>step(1)}><ChevronRight size={18}/></button>
    </div>
    <p aria-live="polite">{current?fieldDescription(current):plot?"The marker lies on a boundary. Adjacent fields are listed below.":"Choose a field to plot an example."}</p>
  </div>;
}

export function Qapf(){
  const [values,set]=useState([30,40,30,0]);
  const [q,a,p,f]=values;
  const plot=classify(q,f,a,p);
  const current=plot?.matches.length===1?plot.matches[0]:null;
  const [flat,level]=useState(false);
  const [m,mafic]=useState(25);
  function choose(field:Field){set(fieldExample(field));}
  function update(i:number,v:number){
    const next=[...values];
    next[i]=v;
    if((i===0||i===3)&&v>0)next[3-i]=0;
    set(next);
  }
  return <div className="lab-grid qapf">
    <Scene key={String(flat)} title={current?"Field "+current.code:"QAPF"} subtitle={current?.label??(plot?"Field boundary":"Plutonic rocks")} initial={flat?[0,90]:[-39,40]} limit={90} minimum={flat?90:18}
      caption="Tap a field to plot it" onRegion={code=>choose(fields.find(f=>f.code===code)!)}
      tools={<button aria-label="Base diagram" title="Base diagram" onClick={()=>level(!flat)} aria-pressed={flat}>2D</button>}>
      {project=><Diagram plot={plot} project={project} m={flat?0:m}/>}
    </Scene>
    <div className="lab-panel">
      <Heading subject="Igneous petrology" title="QAPF diagram">Tap a field or browse its number to plot a rock. Moving from A to P increases the share of plagioclase in the feldspar.</Heading>
      <FieldGuide plot={plot} choose={choose}/>
      <div className="lab-ranges">{["Q · Quartz","A · Alkali feldspar","P · Plagioclase","F · Feldspathoids"].map((label,i)=>
        <Slider key={label} label={label} value={values[i]} set={v=>update(i,v)} unit=""/>)}
        {!flat && <Slider label="M · Other minerals in whole rock" value={m} set={mafic} max={89}/>}</div>
      {!flat && <p className="lab-fine">{m===0?"With no M minerals, the whole rock lies on the base diagram.":"The green point includes M. Follow the line from M to the orange point to classify the rock. The extra axis is a teaching aid."}</p>}
      <div className="lab-result" aria-live="polite">
        {plot?<><h3>{plot.matches.length>1?"Field boundary":plot.matches[0].label}</h3>
          <p>{plot.matches.map(v=>v.code+(plot.matches.length>1?" "+v.label:"")).join(" · ")} · {plot.percent.map((n,i)=>"QAPF"[i]+" "+(+n.toFixed(1))+"%").join(" · ")}</p></>:<p>Set at least one mineral above zero.</p>}
      </div>
      <div className="lab-choices">{[["Granite",30,40,30,0],["Tonalite",25,5,70,0],["Foid syenite",0,76,4,20]].map(([label,...v])=>
        <button key={label} onClick={()=>set(v as number[])}>{label}</button>)}</div>
      <details className="lab-more"><summary>How to read QAPF</summary>
        <p>Use ordinary coarse-grained plutonic rocks with less than 90% M (other minerals). Exclude M, scale Q+A+P+F to 100 and use P/(A+P) across the row. Additional mineral data distinguish rock names within shared fields.</p>
        <p>Quartz (Q) and feldspathoids (F) exclude each other. The upper triangle uses Q and the lower uses F. Fields 6–10 have less than 5% Q. A star (*) marks their quartz varieties and a prime (′) marks their foid-bearing varieties.</p>
      </details>
    </div>
  </div>;
}
