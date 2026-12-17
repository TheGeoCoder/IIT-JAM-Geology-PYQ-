import { useState } from "react";
import { ArrowLeftRight, Axis3D, ChevronDown, Pickaxe } from "lucide-react";
import { Gem, Mini, systems } from "./crystal-model";
import { Heading, Scene, Stats } from "./scene";

export function Crystals(){
  const [index,set]=useState(0);
  const [axes,show]=useState(true);
  const [system,name,formula,lengths,angles,hint,classes]=systems[index];
  return <div className="lab-grid">
    <Scene title={name} subtitle={formula+" · "+system} tools={<button aria-label="Show crystal axes" title="Show crystal axes" aria-pressed={axes} onClick={()=>show(!axes)}><Axis3D size={18}/></button>}>
      {project=><Gem project={project} i={index} axes={axes}/>}
    </Scene>
    <div className="lab-panel">
      <Heading subject="Crystallography" title="Crystal systems">Explore the seven systems. Compare the axes and angles of each idealized crystal.</Heading>
      <div className="system-choices">{systems.map(([title],i)=>
        <button key={title} onClick={()=>set(i)} aria-pressed={i===index}><Mini i={i}/>{title}</button>)}</div>
      <div aria-live="polite" className="lab-result" key={system}>
        <h3>{system}</h3>
        <Stats data={[["Axes",lengths],["Angles",angles]]}/>
        <p>{hint}</p>
      </div>
      <details className="lab-more"><summary>Crystal classes · {classes.split(" · ").length} of 32 <ChevronDown size={16}/></summary>
        <p>{classes}</p><p>Classes group crystals by point symmetry. The seven systems group these 32 classes. Cell dimensions alone can be misleading.</p>
        <p>α is the angle between b and c, β between a and c, and γ between a and b.</p>
      </details>
    </div>
  </div>;
}

const minerals = ["Talc","Gypsum","Calcite","Fluorite","Apatite","Orthoclase","Quartz","Topaz","Corundum","Diamond"];
// The two rows of the transparent specimen sheet follow Mohs rank.
function Specimen({index,x,y,size}:{index:number;x:number;y:number;size:number}){
  const column=index%5, row=Math.floor(index/5);
  return <svg x={x} y={y} width={size} height={size} overflow="hidden"
    viewBox={column*100+" "+row*100+" 100 100"} aria-hidden="true">
    <image href="/art/mohs-specimens.png" width="500" height="200" preserveAspectRatio="none"/>
  </svg>;
}

export function Hardness(){
  const [tool,selectTool]=useState(6);
  const [sample,selectSample]=useState(3);
  const [active,activate]=useState(0);
  const [test,run]=useState(0);
  const a=minerals[tool],b=minerals[sample];
  function choose(i:number){
    if(active===0) { selectTool(i);activate(1); } else selectSample(i);
    run(0);
  }
  return <div className="lab-grid">
    <div className="lab-scene scratch">
      <div className="scene-title"><strong>Scratch test</strong><span>Mohs · 1 to 10</span></div>
      <svg key={test} className={test?"tested":""} viewBox="0 0 460 330" role="img" aria-label={"Tool: "+a+", hardness "+(tool+1)+". Sample: "+b+", hardness "+(sample+1)}>
        <g className="mineral-photo"><Specimen index={sample} x={217} y={108} size={222}/></g>
        {test>0 && tool>sample && <g className="groove" strokeLinecap="round">
          <path d="M264 209L359 185" stroke="#39281b" strokeWidth="7"/>
          <path d="M264 211L359 187" stroke="#fff6d0" strokeWidth="3"/>
        </g>}
        <g className="scratch-tool mineral-photo"><Specimen index={tool} x={32} y={0} size={182}/></g>
        <g className="scratch-labels" fill="#14382f" fontSize="23" fontWeight="700">
          <path d="M192 84H216L237 62H247M244 252H222L198 276H184" fill="none" stroke="#345649" strokeWidth="1.7"/>
          <circle cx="192" cy="84" r="4"/><circle cx="244" cy="252" r="4"/>
          <text x="257" y="51" className="mineral-role">TOOL · {tool+1}</text>
          <text x="257" y="79">{a}</text>
          <text x="173" y="264" textAnchor="end" className="mineral-role">SAMPLE · {sample+1}</text>
          <text x="173" y="292" textAnchor="end">{b}</text>
        </g>
      </svg>
      <button className="lab-primary" onClick={()=>run(test+1)}><Pickaxe size={17}/> {test?"Test again":"Scratch the sample"}</button>
    </div>
    <div className="lab-panel">
      <Heading subject="Mineralogy" title="Mohs hardness">Pick a tool and a sample, then predict which one will scratch the other.</Heading>
      <div className="scratch-pair">
        <button aria-pressed={!active} onClick={()=>activate(0)}>Tool<strong>{a}</strong></button>
        <button aria-label="Swap tool and sample" onClick={()=>{selectSample(tool);selectTool(sample);run(0);}}><ArrowLeftRight size={18}/></button>
        <button aria-pressed={!!active} onClick={()=>activate(1)}>Sample<strong>{b}</strong></button>
      </div>
      <div className="mohs-list">{minerals.map((name,i)=><button key={name} aria-pressed={i===(active?sample:tool)} onClick={()=>choose(i)}>
        <b>{i+1}</b><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><Specimen index={i} x={0} y={0} size={30}/></svg>{name}
      </button>)}</div>
      <div className="lab-result" aria-live="polite">
        <h3>{!test?"Which is harder?":tool===sample?"Same hardness":tool>sample?"A groove forms":"No permanent groove"}</h3>
        <p>{!test?"The scale ranks scratch resistance. A rank of 10 does not mean twice as hard as 5.":tool===sample?"Equal ranks give an inconclusive test. Try a different tool.":tool>sample?a+" ("+(tool+1)+") scratches "+b.toLowerCase()+" ("+(sample+1)+") because it ranks higher.":a+" is softer. A powder streak may rub off. Swap the pair to test the reverse."}</p>
      </div>
      <p className="lab-fine">Illustrated specimens show one possible colour and habit. Identify hardness by the scratch, since colour can vary.</p>
    </div>
  </div>;
}
