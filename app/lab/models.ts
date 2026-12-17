// Principal refractive indices along x, y and z. The wave normal turns in xz.
export const optics = [
  {name:"Calcite",kind:"Uniaxial (−)", indices:[1.658,1.658,1.486]},
  {name:"Quartz",kind:"Uniaxial (+)", indices:[1.544,1.544,1.553]},
  {name:"Gypsum",kind:"Biaxial (+)", indices:[1.519,1.523,1.530]},
  {name:"Glass",kind:"Isotropic", indices:[1.5,1.5,1.5]}
];

export function section([a,b,c]:number[],degrees:number){
  const t=degrees*Math.PI/180;
  const r=1/Math.hypot(Math.cos(t)/a, Math.sin(t)/c);
  return {r, delta:Math.abs(r-b), optic:a===b?0:Math.asin(Math.sqrt((a**-2-b**-2)/(a**-2-c**-2)))*180/Math.PI};
}

// An affine stretch of the inverse squared indices preserves the angles at
// which the central section is circular. Only use these radii for display.
export function displayRadii(indices:number[],enhanced:boolean) {
  if (!enhanced) return indices;
  const inverse=indices.map(n=>1/(n*n));
  const min=Math.min(...inverse), span=Math.max(...inverse)-min;
  if (!span) return indices;
  return inverse.map(v=>1.76 / Math.sqrt(1+1.55*(v-min)/span));
}

const granitoids=["Alkali feldspar granite","Syenogranite","Monzogranite","Granodiorite","Tonalite"];
const middle=["Alkali feldspar syenite","Syenite","Monzonite","Monzodiorite / monzogabbro","Diorite / gabbro / anorthosite"];
const foids=["Foid syenite","Foid monzosyenite","Foid monzodiorite / monzogabbro","Foid diorite / gabbro"];
const feldspars=[0,10,35,65,90,100];

function band(bottom:number,top:number,labels:string[],codes:string[],bounds=feldspars) {
  return labels.map((label,i)=>({bottom,top,left:bounds[i],right:bounds[i+1],label,code:codes[i]}));
}
// Signed vertical coordinate is +Q or −F. Horizontal coordinate is P/(A+P).
export const fields=[
  ...band(90,100,["Quartzolite"],["1a"],[0,100]),
  ...band(60,90,["Quartz-rich granitic rock"],["1b"],[0,100]),
  ...band(20,60,granitoids,["2","3a","3b","4","5"]),
  ...band(5,20,middle.map(s=>"Quartz "+s.toLowerCase()),["6*","7*","8*","9*","10*"]),
  ...band(0,5,middle,["6","7","8","9","10"]),
  ...band(-10,0,middle.map(s=>"Foid-bearing "+s.toLowerCase()),["6′","7′","8′","9′","10′"]),
  ...band(-60,-10,foids,["11","12","13","14"],[0,10,50,90,100]),
  ...band(-100,-60,["Foidolite"],["15"],[0,100])
];

export type Field = (typeof fields)[number];

// A reproducible example inside a field, away from ambiguous boundaries.
export function fieldExample(field:Field) {
  const h=Math.round((field.top+field.bottom)/2);
  const total=100-Math.abs(h);
  const p=Math.round(total*(field.left+field.right)/200);
  return [Math.max(0,h),total-p,p,Math.max(0,-h)];
}

export function fieldDescription(field:Field) {
  const {code,bottom,top,left,right}=field;
  if(code==="1a") return "At the Q tip, quartz makes up 90–100% of the normalized minerals.";
  if(code==="1b") return "Just below quartzolite, quartz makes up 60–90% of the normalized minerals.";
  if(code==="15") return "At the F tip, feldspathoids make up 60–100% of the normalized minerals.";
  const side=top>0?"Quartz":"Feldspathoids";
  const band=bottom===0 ? "Quartz is below 5%." :
    side+" make"+(top>0?"s":"")+" up "+Math.min(Math.abs(bottom),Math.abs(top))+"–"+Math.max(Math.abs(bottom),Math.abs(top))+"%.";
  const ratio=left===0?"Under 10%":right===100?"Over 90%":left+"–"+right+"%";
  return band+" "+ratio+" of the feldspar is plagioclase."+
    (code.startsWith("10")?" Check mafic content and plagioclase chemistry to separate these rocks.":
      field.label.includes("/")?" Plagioclase chemistry distinguishes the two names.":"");
}

export function classify(q:number,f:number,a:number,p:number) {
  const total=q+a+p+f;
  if(total===0 || (q>0 && f>0))return null;
  const h=100*(q-f)/total, x=a+p===0?0:100*p/(a+p);
  const matches=fields.filter(b=>h>=b.bottom && h<=b.top && x>=b.left && x<=b.right && !(h===0 && b.top===0));
  return {h,x,matches,percent:[q,a,p,f].map(v=>100*v/total)};
}

// Distances in a local plane with a shallow source. Velocities in km/s.
export const pSpeed=6, sSpeed=3.5;
export const kmPerSecond=1/(1/sSpeed-1/pSpeed);
export const stations=[[-96,-72],[128,-96],[0,144]];
export const events=[[0,0],[48,36],[-48,36]];
export function readings(event:number) {
  const [x,y]=events[event];
  return stations.map(([a,b])=>{
    const distance=Math.hypot(a-x,b-y);
    return {distance,delay:distance/kmPerSecond};
  });
}
