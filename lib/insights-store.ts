import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname,join } from "node:path";
import type { Dashboard, Note, Count, Metric } from "./insights";

type Command =
  | {op:"count";metric:Metric;bucket:string}
  | {op:"send";note:Note}
  | {op:"read";offset:number;limit:number}
  | {op:"review"|"delete";id:string;reviewed:boolean};

type Report = Omit<Dashboard,"today"|"storage">;
export type Dates={today:string;firstDay:string;firstNote:string};

export function localStore(file:string, cmd:Command, dates:Dates):Report|null {
  mkdirSync(dirname(file),{recursive:true,mode:0o700});
  const db=new DatabaseSync(file);
  try{
    db.exec(`PRAGMA busy_timeout=3000;
      CREATE TABLE IF NOT EXISTS totals (
        day TEXT, metric TEXT, bucket TEXT, total INTEGER NOT NULL,
        PRIMARY KEY(day,metric,bucket));
      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY, day TEXT NOT NULL, category TEXT, rating INTEGER,
        message TEXT NOT NULL, reviewed INTEGER DEFAULT 0);
      CREATE INDEX IF NOT EXISTS notes_day ON notes(day);
      BEGIN IMMEDIATE;`);
    db.prepare("DELETE FROM totals WHERE day < ?").run(dates.firstDay);
    db.prepare("DELETE FROM notes WHERE day < ?").run(dates.firstNote);
    let result:Report|null=null;
    switch(cmd.op) {
      case "count":
        db.prepare("INSERT INTO totals VALUES(?,?,?,1) ON CONFLICT(day,metric,bucket) DO UPDATE SET total=total+1")
          .run(dates.today,cmd.metric,cmd.bucket);
        break;
      case "send": {
        const n=cmd.note;
        db.prepare("INSERT INTO notes(id,day,category,rating,message) VALUES(?,?,?,?,?)")
          .run(n.id,n.day,n.category,n.rating,n.message);
        break;
      }
      case "review":
        db.prepare("UPDATE notes SET reviewed=? WHERE id=?").run(Number(cmd.reviewed),cmd.id);
        break;
      case "delete":
        db.prepare("DELETE FROM notes WHERE id=?").run(cmd.id);
        break;
      case "read": {
        const stats=db.prepare("SELECT count(*) AS total, count(*) FILTER (WHERE reviewed=0) AS unread FROM notes").get()!;
        const notes=db.prepare("SELECT * FROM notes ORDER BY day DESC,rowid DESC LIMIT ? OFFSET ?")
          .all(cmd.limit,cmd.offset).map(row=>({...row,reviewed:Boolean(row.reviewed)})) as Note[];
        result={counts:db.prepare("SELECT * FROM totals").all() as Count[],notes,
          total:Number(stats.total),unread:Number(stats.unread)};
      }
    }
    db.exec("COMMIT");
    return result;
  } finally { db.close(); }
}

// Use the built-in SQLite database on the local Node server. Vercel needs
// persistent storage, so fail visibly instead of writing to a temporary disk.
export async function store(cmd:Command,dates:Dates){
  const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SECRET_KEY;
  if(url || key || process.env.VERCEL) {
    if(!url || !key || !url.startsWith("https://"))throw new Error("Storage not configured");
    const response=await fetch(new URL("/rest/v1/rpc/strata_insights",url),{
      method:"POST",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(8000),
      headers:{"Content-Type":"application/json",apikey:key},
      body:JSON.stringify({payload:{...cmd,...dates}})
    });
    if(!response.ok)throw new Error("Storage unavailable");
    return {storage:"Supabase",result:cmd.op==="read"?await response.json() as Report:null};
  }
  const file=process.env.STRATA_DB_PATH || join(process.cwd(),".strata","insights.sqlite");
  return {storage:"Local SQLite",result:localStore(file,cmd,dates)};
}
