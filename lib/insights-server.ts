import { dayInIndia } from "./insights";

export function dates(){
  const now=Date.now();
  return {today:dayInIndia(now),firstDay:dayInIndia(now-89*86400000),firstNote:dayInIndia(now-179*86400000)};
}

export function reply(body:object,status=200){
  return Response.json(body,{status,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex"}});
}

// Short, per-process burst guard. No client addresses or identifiers.
const windows=new Map<string,{end:number;hits:number}>();
export function busy(channel:string,max:number){
  const now=Date.now();
  let slot=windows.get(channel);
  if(!slot||slot.end<=now) {
    slot={end:now+60000,hits:0};
    windows.set(channel,slot);
  }
  return ++slot.hits>max;
}

export async function input(request:Request,max=8192) {
  try {
    const origin=request.headers.get("origin");
    if(!origin || new URL(origin).host!==request.headers.get("host") ||
        request.headers.get("sec-fetch-site")==="cross-site" ||
        request.headers.get("content-type")?.split(";")[0]!=="application/json" ||
        Number(request.headers.get("content-length"))>max)return null;
    const reader=request.body?.getReader();
    if(!reader)return null;
    const decoder=new TextDecoder();
    let size=0,raw="";
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>max){await reader.cancel();return null;}
      raw+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(raw+decoder.decode());
  }catch{return null;}
}
