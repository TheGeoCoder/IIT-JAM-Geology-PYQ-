import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmdirSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { dayInIndia, daysEnding, parseNote, validEvent } from "../lib/insights.ts";
import { localStore } from "../lib/insights-store.ts";

test("analytics accepts only fixed categories without user data",()=>{
  for(const [metric,bucket] of [["page","/lab"],["visit","compact"],["lab-check","optics"],
    ["lab-open","epicenter"],["timed-start","2025"],["practice-finish","2015"]]){
    assert.ok(validEvent({metric,bucket}));
    assert.ok(!validEvent({metric,bucket,score:80}));
  }
  for(const [metric,bucket] of [["page","/admin"],["page","/lab?search=name"],["page","__proto__"],
    ["lab-open","toString"],["timed-start","2007"],["visit","name@example.com"],["score","2025"]]){
    assert.ok(!validEvent({metric,bucket}));
  }
});

test("feedback validates optional ratings, category, trap field and message length",()=>{
  const data={category:"Other",rating:null,message:"Five stars"};
  assert.deepEqual(parseNote({...data,message:" Five stars "}),data);
  assert.equal(parseNote({...data,rating:5}).rating,5);
  for(const change of [{rating:0},{rating:3.5},{rating:6},{category:"unknown"},
    {website:"spam"},{message:"     "},{message:"a".repeat(1501)},{message:"abcde\0"}]){
    assert.equal(parseNote({...data,...change}),null);
  }
});

test("India time totals roll over at midnight across year boundaries",()=>{
  assert.equal(dayInIndia(Date.parse("2025-12-31T18:29:59Z")),"2025-12-31");
  assert.equal(dayInIndia(Date.parse("2025-12-31T18:30:00Z")),"2026-01-01");
  assert.deepEqual(daysEnding("2026-01-02",3),["2025-12-31","2026-01-01","2026-01-02"]);
});

test("totals aggregate and feedback supports pagination, review, deletion and expiry",t=>{
  const dir=mkdtempSync(join(tmpdir(),"strata-insights-"));
  const file=join(dir,"test.sqlite");
  t.after(()=>{unlinkSync(file);rmdirSync(dir);});
  const stamp={today:"2026-01-01",firstDay:"2025-10-04",firstNote:"2025-07-06"};
  const write=cmd=>localStore(file,cmd,stamp);
  const read=(offset=0)=>write({op:"read",offset,limit:1});
  const event={metric:"lab-open",bucket:"seismic"};
  for(let i=0;i<3;i++)write({op:"count",...event});
  assert.deepEqual({...read().counts[0]},{day:stamp.today,...event,total:3});
  for(const id of ["first","second"]){
    write({op:"send",note:{id,day:stamp.today,category:"Other",message:"It's a test",rating:null}});
  }
  assert.equal(read().unread,2);
  assert.equal(read().notes[0].id,"second");
  assert.equal(read(1).notes[0].id,"first");
  write({op:"review",id:"second",reviewed:true});
  assert.equal(read().unread,1);
  assert.equal(read().notes[0].reviewed,true);
  write({op:"delete",id:"first"});
  assert.equal(read().total,1);
  stamp.firstDay="2026-01-02";
  assert.equal(read().counts.length,0);
  assert.equal(read().total,1);
  stamp.firstNote="2026-01-02";
  assert.equal(read().total,0);
});
