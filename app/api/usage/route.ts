import { validEvent } from "@/lib/insights";
import { busy, dates, input, reply } from "@/lib/insights-server";
import { store } from "@/lib/insights-store";

export async function POST(request:Request){
  if(request.headers.get("sec-gpc")==="1"||request.headers.get("dnt")==="1")return new Response(null,{status:204});
  if(busy("counters",1200))return reply({error:"Try later"},429);
  const event=await input(request,160);
  if(!validEvent(event))return reply({error:"Invalid counter"},400);
  try{
    await store({op:"count",metric:event.metric,bucket:event.bucket},dates());
    return new Response(null,{status:204});
  }catch{return reply({error:"Counters unavailable"},503);}
}
