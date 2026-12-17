import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { NextRequest } from "next/server";
import { busy, dates, input, reply } from "@/lib/insights-server";
import { inboxSize } from "@/lib/insights";
import { store } from "@/lib/insights-store";

const key=process.env.STRATA_ADMIN_KEY;
const cookie="strata-owner";
const ttl=60*60*4;
const denied=()=>reply({error:"Sign in with your owner key."},401);
function equal(a:string,b:string){
  const x=Buffer.from(a),y=Buffer.from(b);
  return x.length===y.length && timingSafeEqual(x,y);
}
function sign(data:string){
  return createHmac("sha256",key!).update("strata-owner:"+data).digest("base64url");
}
function allowed(request:NextRequest){
  if(!key||key.length<32)return false;
  const parts=request.cookies.get(cookie)?.value.split(".");
  return parts?.length===3 && Number(parts[0])>Date.now() && equal(sign(parts[0]+"."+parts[1]),parts[2]);
}
function session(login:boolean){
  const response=reply({ok:true});
  const payload=(Date.now()+ttl*1000)+"."+randomBytes(16).toString("hex");
  response.headers.set("Set-Cookie",cookie+"="+(login?payload+"."+sign(payload):"")+
    "; Max-Age="+(login?ttl:0)+"; HttpOnly; SameSite=Strict; Path=/api/admin"+
    (process.env.NODE_ENV==="production"?"; Secure":""));
  return response;
}

export async function GET(request:NextRequest){
  if(!allowed(request))return denied();
  const offset=Number(request.nextUrl.searchParams.get("offset")??0);
  if(!Number.isSafeInteger(offset)||offset<0)return reply({error:"Invalid page"},400);
  try{
    const stamp=dates();
    const {storage,result}=await store({op:"read",offset,limit:inboxSize},stamp);
    if(!result)throw Error();
    return reply({...result,storage,today:stamp.today});
  }catch{return reply({error:"Storage unavailable. Check the database configuration."},503);}
}

export async function POST(request:NextRequest){
  const body=await input(request,600);
  if(!body)return reply({error:"Invalid request"},400);
  if(body.op==="logout")return session(false);
  if(body.op==="login"){
    if(busy("signin",15))return reply({error:"Please wait a minute before trying again."},429);
    if(!key||key.length<32)return reply({error:"Owner access has not been configured."},503);
    return typeof body.key==="string" && equal(body.key,key)?session(true):denied();
  }
  if(!allowed(request))return denied();
  if(!["review","delete"].includes(body.op)||typeof body.id!=="string"||
    !/^[a-f0-9-]{36}$/.test(body.id)||(body.op==="review"&&typeof body.reviewed!=="boolean"))
    return reply({error:"Invalid message action"},400);
  try{
    await store({op:body.op,id:body.id,reviewed:body.reviewed===true},dates());
    return reply({ok:true});
  }catch{return reply({error:"Unable to update this message."},503);}
}
