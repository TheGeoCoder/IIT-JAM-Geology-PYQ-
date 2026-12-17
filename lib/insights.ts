// Only these categories can reach the counters. Never pass URLs or response data.
export const pages: Record<string,string> = {
  "/":"Home", "/tests":"Paper library", "/mock":"Mock test", "/results":"Results",
  "/topics":"Topic practice", "/preview":"Question preview", "/lab":"Visual Lab",
  "/feedback":"Feedback", "/privacy":"Privacy"
};
export const labs: Record<string,string> = {
  crystals:"Crystal systems", mohs:"Mohs scale", optics:"Indicatrix", qapf:"QAPF diagram",
  seismic:"Seismic waves", epicenter:"Epicenter"
};
export const categories=["Suggestion","Question correction","Technical issue","Visual Lab","Other"];
export const metrics=["page","visit","timed-start","timed-finish","practice-start","practice-finish","lab-open","lab-check"] as const;
export type Metric=typeof metrics[number];
export type Count={day:string;metric:Metric;bucket:string;total:number};
export type Note={id:string;day:string;category:string;rating:number|null;message:string;reviewed:boolean};
export type Dashboard={counts:Count[];notes:Note[];total:number;unread:number;today:string;storage:string};
export const inboxSize=12;

export function validEvent(value:unknown):value is {metric:Metric;bucket:string} {
  if(!value || typeof value!=="object" || Object.keys(value).length!==2) return false;
  const {metric,bucket}=value as Record<string,string>;
  if(!metrics.includes(metric as Metric)||typeof bucket!=="string")return false;
  if(metric==="page")return Object.hasOwn(pages,bucket);
  if(metric==="visit")return ["compact","wide"].includes(bucket);
  if(metric.startsWith("lab-"))return Object.hasOwn(labs,bucket);
  return /^20(?:1[5-9]|2[0-5])$/.test(bucket);
}
export function parseNote(value:unknown) {
  if(!value || typeof value!=="object")return null;
  const {category,rating,message,website}=value as Record<string,unknown>;
  if(website || typeof category!=="string" || !categories.includes(category) ||
    typeof message!=="string" || message.trim().length<5 || message.length>1500 ||
    message.includes("\0") || (rating!==null && (typeof rating!=="number" || !Number.isInteger(rating) || rating<1 || rating>5)))return null;
  return {category,rating,message:message.trim()};
}
export function dayInIndia(time=Date.now()){
  return new Date(time+330*60000).toISOString().slice(0,10);
}
export function daysEnding(today:string,n:number){
  return Array.from({length:n},(_,i)=>new Date(Date.parse(today)-(n-1-i)*86400000).toISOString().slice(0,10));
}
