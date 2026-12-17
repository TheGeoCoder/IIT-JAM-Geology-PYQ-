import { useEffect, useRef } from "react";
import land from "./land.json";
import { rad, projection } from "./scene";

// Natural Earth 1:110m physical land polygons. Rasterize once, then sample
// the near hemisphere by applying the inverse of the orthographic camera.
let pixels:Uint8ClampedArray;
function texture() {
  if(pixels)return pixels;
  const c=document.createElement("canvas");
  c.width=1440;c.height=720;
  const ctx=c.getContext("2d")!;
  ctx.fillStyle="#176778";
  ctx.fillRect(0,0,1440,720);
  ctx.fillStyle="#a5bf83";
  ctx.strokeStyle="#e3d6a4";
  ctx.beginPath();
  for(const ring of land){
    ring.forEach(([lon,lat],i)=>{
      if(i===0)ctx.moveTo(720+lon*4,360-lat*4);
      else ctx.lineTo(720+lon*4,360-lat*4);
    });
    ctx.closePath();
  }
  ctx.fill("evenodd");
  ctx.stroke();
  pixels=ctx.getImageData(0,0,1440,720).data;
  return pixels;
}

export function Globe({yaw,pitch,limit,distance}:{yaw:number;pitch:number;limit:number;distance:number}){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const ctx=ref.current?.getContext("2d");
    if(!ctx)return;
    const map=texture(),size=420,r=size/2,img=ctx.createImageData(size,size);
    const u=Math.cos(pitch*rad),v=Math.sin(pitch*rad),c=Math.cos(yaw*rad),s=Math.sin(yaw*rad);
    const start=Math.cos(103*rad),end=Math.cos(limit*rad);
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const x=(i+.5-r)/r,y=(j+.5-r)/r;
      const z2=1-x*x-y*y;
      if(z2<0)continue;
      const z=Math.sqrt(z2);
      const m=-y*v-z*u;
      const lon=Math.atan2(x*c-m*s,-x*s-m*c)/rad;
      const lat=Math.asin(Math.min(1,Math.max(-1,-y*u+z*v)))/rad;
      const src=(Math.min(719,Math.floor((90-lat)*4))*1440+Math.floor((lon+180)*4)%1440)*4;
      const dot=-x*s-m*c;
      const shadow=dot<=start && dot>=end;
      const grid=Math.abs(lat%15)<.27||Math.abs(lon%15)<.27;
      const light=.72+.35*z-.24*x-.28*y;
      const idx=(j*size+i)*4;
      for(let k=0;k<3;k++){
        const color=shadow?map[src+k]*.33+[181,70,33][k]:map[src+k];
        img.data[idx+k]=color*light+(grid?20:0)+(1-z)**3*55;
      }
      img.data[idx+3]=255;
    }
    ctx.putImageData(img,0,0);
    const project=projection(yaw,pitch);
    const dot=(deg:number,text:string)=>{
      const [x,y,z]=project([Math.sin(deg*rad),-Math.cos(deg*rad),0]);
      if(z>.001)return;
      ctx.beginPath();ctx.arc(r+x*r,r+y*r,9,0,2*Math.PI);ctx.lineWidth=4;ctx.strokeStyle="#14382f";
      ctx.fillStyle=deg?"white":"#ffd258";ctx.fill();ctx.stroke();
      ctx.font="bold 16px sans-serif";ctx.lineWidth=3;
      ctx.textAlign=x>.48?"right":x<-.48?"left":"center";
      ctx.strokeText(text,r+x*r,r+y*r-16);ctx.fillText(text,r+x*r,r+y*r-16);
    };
    dot(0,"Source");dot(distance,"Station");
  },[yaw,pitch,distance,limit]);
  return <canvas ref={ref} width="420" height="420" className="lab-globe" aria-label="Earth with the shadow zone shaded orange. Rotate to see the far side."/>;
}
