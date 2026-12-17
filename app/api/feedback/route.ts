import { randomUUID } from "node:crypto";
import { parseNote } from "@/lib/insights";
import { busy, dates, input, reply } from "@/lib/insights-server";
import { store } from "@/lib/insights-store";

export async function POST(request:Request){
  const data=parseNote(await input(request));
  if(!data)return reply({error:"Check the category and enter 5 to 1,500 characters."},400);
  if(busy("notes",20))return reply({error:"Please wait a minute before sending again."},429);
  try {
    const stamp=dates();
    await store({op:"send",note:{...data,id:randomUUID(),day:stamp.today,reviewed:false}},stamp);
    return reply({ok:true},201);
  }catch{return reply({error:"Feedback could not be saved. Please try again later."},503);}
}
