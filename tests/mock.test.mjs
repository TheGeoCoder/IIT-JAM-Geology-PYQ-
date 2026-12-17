import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { report, grade, isAnswered } from "../lib/grading.ts";
import { start, elapsed, expired, pause, finish, clock, duration } from "../lib/attempt.ts";

const load = year => JSON.parse(readFileSync(new URL("../DATA/questions/" + year + ".json", import.meta.url)));
const paper = load(2020);
const years = Object.keys(JSON.parse(readFileSync(new URL("../scripts/archive_sources.json", import.meta.url))))
  .map(Number).filter(year => year >= 2015);
test("2020 mixed submission, flags independent, both MCQ penalties accumulate exactly", () => {
  assert.deepEqual(grade(paper, { 1:"A", 11: paper[10].correctAnswer === "D" ? "A" : "D",
    31:"BA", 32:"AB", 41:"34.6", 42:"0", 43:"87" }),
    {score:3, correct:3, wrong:4, skipped:53, awarded:0});
  assert.equal(grade(paper, {1:"C"}).score, -1/3);
  assert.equal(grade(paper, {1:"B",31:"BA",41:"34.61"}).score, 4);
});
test("empty, incomplete, and zero NAT responses", () => {
  for (const value of ["", "-", ".", "-.", " ", "1e2", "Infinity"]) assert.equal(isAnswered("NAT", value), false);
  assert.ok(isAnswered("NAT", "0") && isAnswered("NAT","-.5"));
  assert.equal(grade(paper, {}).skipped,60);
  assert.equal(grade(paper,{41:"0"}).wrong,1);
});
test("no partial credit, no extra selections, alternatives are separate", () => {
  assert.equal(grade(paper,{31:"A",32:"ABCD",35:"C"}).score,2);
  const y21 = load(2021), y19 = load(2019);
  for (const v of ["A","BA"]) assert.equal(grade(y21, {31:v}).score,2);
  for (const v of ["0.12",".125","0.13","0.25"]) assert.equal(grade(y19,{47:v}).score,1);
  assert.equal(grade(y19,{47:"0.20"}).score,0);
  assert.equal(grade(paper, {41:"34.64001"}).score,0);
  assert.equal(grade(paper, {41:"34.64"}).score,1);
  assert.equal(grade(load(2022),{}).awarded,2);
  assert.equal(grade(load(2022),{}).score,4);
});
test("2023 Q53 accepts two distinct inclinations, not the interval between them", () => {
  const questions = load(2023);
  for (const angle of ["30", "150"]) assert.equal(grade(questions, {53:angle}).score, 2);
  for (const angle of ["29", "90", "151"]) assert.equal(grade(questions, {53:angle}).wrong, 1);
});
test("2024 numerical limits and 2025 marks to all follow the master keys", () => {
  const y24 = load(2024), y25 = load(2025);
  for (const value of ["0.792", "0.794", "0.796"]) assert.equal(grade(y24, {53:value}).score, 2);
  assert.equal(grade(y24, {53:"0.797"}).score, 0);
  for (const answers of [{}, {22:"A"}, {22:"D"}]) {
    const result = report(y25, answers);
    assert.equal(result.score, 2);
    assert.equal(result.review[21].outcome, "awarded");
    assert.equal(result.wrong, 0);
  }
  assert.equal(grade(y25, {31:"BA", 45:"0"}).score, 5);
});
test("all supplied keys earn 100 including all alternate ranges and marks to all", () => {
  for (const year of years) {
    const bank=load(year);
    for (const endpoint of ["min","max"]) {
      const answers={};
      for (const q of bank) {
        const k = q.correctAnswer;
        answers[q.questionNumber] = typeof k==="string" ? k : Array.isArray(k) ? k.join("") : String(k[endpoint] ?? "");
      }
      assert.equal(grade(bank, answers).score,100, String(year));
      for (const q of bank) for (const k of q.alternativeAnswers ?? []) {
        const value = typeof k==="string" ? k : Array.isArray(k) ? k.join("") : String(k[endpoint]);
        assert.equal(grade(bank,{...answers,[q.questionNumber]:value}).score,100);
      }
    }
  }
});
test("deadline survives reload, timed mode cannot pause, stop is idempotent", () => {
  const a=start(false,1000);
  assert.equal(clock(duration),"03:00:00");
  assert.equal(pause(a,5000),a);
  assert.equal(expired(a,duration+999),false);
  const copy=JSON.parse(JSON.stringify(a));
  assert.equal(expired(copy,duration+1000),true);
  const done=finish(copy,duration+32000);
  assert.equal(elapsed(done,Infinity),duration);
  assert.equal(finish(done,duration+42000),done);
});
test("practice can pause and resume without losing time", () => {
  const paused=pause(start(true,1000),4000);
  assert.equal(elapsed(paused,10000),3000);
  const resumed=pause(paused,11000);
  assert.equal(elapsed(resumed,12000),4000);
  assert.equal(expired(resumed,2*duration),false);
});


test("review and grouped scores reconcile for every year", () => {
  for (const y of years) {
    const r=report(load(y),{1:"A",2:"C",12:"A",31:"BA",32:"ABC",42:"-5",53:"13"});
    assert.equal(r.review.length,60);
    assert.equal(r.topics.length,9);
    assert.deepEqual(r.sections.map(s=>s.maximum),[50,20,30]);
    assert.equal(r.review.reduce((n,x)=>n+x.thirds,0)/3,r.score);
    for (const groups of [r.topics,r.sections]) {
      for (const key of ["earned","bonus","maximum","correct","wrong","skipped","attempted","awarded","total"]) {
        assert.equal(groups.reduce((sum,g)=>sum+g[key],0),r[key]);
      }
      assert.ok(Math.abs(groups.reduce((sum,g)=>sum+g.score,0)-r.score)<1e-10);
      assert.ok(groups.every(g=>g.attempted ? g.accuracy===Math.round(g.correct/g.attempted*100) : g.accuracy===null));
    }
  }
});
test("skips and marks awarded to all do not distort accuracy", () => {
  const blank=report(load(2022),{});
  assert.equal(blank.bonus,4);
  assert.equal(blank.attempted,0);
  assert.equal(blank.accuracy,null);
  assert.equal(blank.review[20].outcome,"awarded");
  assert.equal(blank.review[25].thirds,6);
  const r=report(paper,{1:"B",2:"A",31:"AB",41:"34.6"});
  assert.equal(r.accuracy,75);
  assert.equal(r.score,11/3);
  assert.equal(r.penalty,1/3);
  assert.equal(r.review[1].thirds,-1);
  assert.equal(r.review[30].accepted[0],"A, B");
  assert.ok(r.review.every(x=>x.explanation && x.status==="AI-generated"));
  assert.equal(r.review[40].accepted[0],"34.6 to 34.64");
  assert.deepEqual(report(load(2021),{31:"A"}).review[30].accepted.sort(),["A","A, B"]);
  assert.equal(report(load(2019),{47:".2"}).review[46].outcome,"wrong");
});
