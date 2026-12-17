import { useId } from "react";
import { path, projection, rad, range, scale, type Project, type Vec } from "./scene";

export const systems = [
  ["Cubic", "Fluorite", "CaF₂", "a = b = c", "α = β = γ = 90°", "Four threefold axes run along the body diagonals.", "23 · m3̅ · 432 · 4̅3m · m3̅m", 262],
  ["Tetragonal", "Zircon", "ZrSiO₄", "a = b ≠ c", "α = β = γ = 90°", "A single fourfold rotation or rotoinversion axis runs along c.", "4 · 4̅ · 4/m · 422 · 4mm · 4̅2m · 4/mmm", 34],
  ["Orthorhombic", "Topaz", "Al₂SiO₄(F,OH)₂", "a ≠ b ≠ c", "α = β = γ = 90°", "Look for three perpendicular symmetry directions, with twofold axes or mirror normals.", "222 · mm2 · mmm", 194],
  ["Hexagonal", "Beryl", "Be₃Al₂Si₆O₁₈", "a = b ≠ c", "α = β = 90°, γ = 120°", "A sixfold rotation or rotoinversion axis runs along c. The prism shows the conventional hexagonal outline.", "6 · 6̅ · 6/m · 622 · 6mm · 6̅m2 · 6/mmm", 163],
  ["Trigonal", "Calcite", "CaCO₃", "a = b = c", "α = β = γ ≠ 90°", "One principal threefold direction. This example uses rhombohedral axes. Trigonal crystals can also use hexagonal axes.", "3 · 3̅ · 32 · 3m · 3̅m", 14],
  ["Monoclinic", "Gypsum", "CaSO₄·2H₂O", "a ≠ b ≠ c", "α = γ = 90°, β ≠ 90°", "In the unique-b setting, b is perpendicular to a and c. The a–c angle is oblique.", "2 · m · 2/m", 207],
  ["Triclinic", "Microcline", "KAlSi₃O₈", "a ≠ b ≠ c", "No angles fixed", "Only identity or inversion symmetry is required. No edge lengths or angles must be equal.", "1 · 1̅", 342]
] as const;

const cells = [
  [1,1,1,90,90,90], [.8,.8,1.55,90,90,90], [1.05,.64,1.48,90,90,90],
  [.95,.95,1.55,90,90,120], [1,1,1,72,72,72], [1,.74,1.4,90,115,90], [1,.76,1.35,108,115,73]
];

function cell(i:number) {
  const [a,b,c,A,B,C]=cells[i];
  const ca=Math.cos(A*rad),cb=Math.cos(B*rad),cg=Math.cos(C*rad),sg=Math.sin(C*rad);
  const cy=(ca-cb*cg)/sg;
  const axes:Vec[]=[[a,0,0],[b*cg,b*sg,0],[c*cb,c*cy,c*Math.sqrt(1-cb*cb-cy*cy)]];
  const k=i===3?6:4;
  const points=range(k*2).map((j):Vec=>{
    const z=j<k?-1:1;
    if(i===3)return [1.25*Math.cos(j*Math.PI/3),1.25*Math.sin(j*Math.PI/3),c*z];
    const v=[j%4===0||j%4===3?-1:1,j%4<2?-1:1,z];
    return [0,1,2].map(t=>v[0]*axes[0][t]+v[1]*axes[1][t]+v[2]*axes[2][t]) as Vec;
  });
  const faces=[range(k).reverse(),range(k).map(j=>j+k),...range(k).map(j=>[j,(j+1)%k,k+(j+1)%k,k+j])];
  const radius=Math.max(...points.map(p=>Math.hypot(...p)));
  return {points:points.map(v=>scale(v,149/radius)),faces,axes:axes.map(v=>scale(v,1/Math.hypot(...v)))};
}
const models=cells.map((_,i)=>cell(i));
function mix(a:Vec,b:Vec,t:number):Vec {
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
}
const tiny=projection(34,22);
export function Mini({i}:{i:number}){
  const {points,faces}=models[i];
  const v=points.map(tiny);
  return <svg width="36" height="32" viewBox="-165 -160 330 320" aria-hidden="true">
    {faces.map((f,j)=><polygon key={j} points={path(f.map(n=>v[n]))} stroke="currentColor" strokeWidth="10" fill="currentColor" fillOpacity={j===1?.22:.05} strokeLinejoin="round"/>)}
  </svg>;
}

export function Gem({project,i,hue=systems[i][7],axes=false}:{project:Project;i:number;hue?:number;axes?:boolean}){
  const id=useId().replace(/[^a-zA-Z0-9]/g,"");
  const model=models[i], v=model.points.map(project);
  const color=(light:number,sat=59)=>"hsl("+hue+" "+sat+"% "+light+"%)";
  const faces=model.faces.map((f,j)=>{
    const p=f.map(n=>v[n]);
    const center=p.reduce((a,b)=>[a[0]+b[0]/p.length,a[1]+b[1]/p.length,a[2]+b[2]/p.length] as Vec,[0,0,0] as Vec);
    const [a,b,c]=p;
    const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    return {p,j,center,front:area<0};
  }).sort((a,b)=>Number(a.front)-Number(b.front)||b.center[2]-a.center[2]);
  return <>
    <defs>
      <radialGradient id={id+"s"}><stop stopColor={color(22)} stopOpacity=".33"/><stop offset="1" stopColor={color(42)} stopOpacity="0"/></radialGradient>
      {faces.map(({j,center:[x,y]})=>{
        const l=44-y*.21-x*.13;
        return <linearGradient key={j} id={id+j} x1="0" y1="0" x2={j%2?".8":".4"} y2="1">
          <stop stopColor={color(l+27)}/><stop offset=".28" stopColor={color(l+7)}/><stop offset=".7" stopColor={color(l-11)}/><stop offset="1" stopColor={color(l+19)}/>
        </linearGradient>;
      })}
    </defs>
    <ellipse cy="156" rx="148" ry="20" fill={"url(#"+id+"s)"}/>
    {faces.map(({j,p,center,front})=><g key={j} opacity={front?.93:.54}>
      <polygon points={path(p)} fill={"url(#"+id+j+")"} stroke={color(28)} strokeWidth="1"/>
      {front && p.map((a,k)=>{
        const b=p[(k+1)%p.length],c=p[(k+2)%p.length];
        return <g key={k}>
          <polygon points={path([a,b,mix(c,center,.92)])} fill={k%2?"#fff":color(18)} opacity={k%2?.105:.16}/>
          <polygon points={path([a,mix(a,b,.75),mix(b,center,.23),mix(a,center,.14)])} fill={k%2?color(29):"#fff"} opacity=".17"/>
          <polygon points={path([a,b,mix(b,center,.055),mix(a,center,.055)])} fill={k%2?"#fff":color(92)} opacity={k%2?.46:.24}/>
          <path d={"M"+path([a,b])} fill="none" stroke="white" strokeWidth="1.3" opacity=".9"/>
        </g>;
      })}
      {front && [0.09,.17,.21,.28,.48,.55].map((t,k)=><polygon key={t} points={path(p.map(a=>mix(a,center,t)))} fill={k===4?color(26):"none"} stroke={color(96)} opacity={k%2?.3:.16} strokeWidth={k===3?3:.7}/>)}
      {front && range(34).map(k=>{
        const a=mix(p[k%p.length],p[(k+1)%p.length],(k*.382)%1);
        const [x,y]=mix(a,center,((k+1)*.217)% .86);
        return <circle key={k} cx={x} cy={y} r={k%7===0?1.25:.56} opacity=".49" fill="white"/>;
      })}
    </g>)}
    {axes && model.axes.map((v,k)=>{
      const end=project(scale(v,165));
      const [x,y]=end;
      if(Math.hypot(x,y)<12)return null;
      return <g key={k} stroke="#193e32">
        <line x1={-x} y1={-y} x2={x} y2={y} strokeDasharray="4 4" strokeOpacity=".7" strokeWidth="1.25"/>
        <circle cx={x} cy={y} r="3" fill="#fff6de"/>
        <text x={x*1.08} y={y*1.08+5} textAnchor="middle" fill="#183d34" stroke="#fffaf0" paintOrder="stroke" strokeWidth="3" fontSize="20" fontFamily="Georgia" fontStyle="italic">{'abc'[k]}</text>
      </g>;
    })}
  </>;
}
