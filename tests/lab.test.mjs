import { test } from "node:test";
import assert from "node:assert/strict";
import { classify, displayRadii, events, fieldExample, fieldDescription, fields, kmPerSecond, optics, pSpeed, readings, section, sSpeed, stations } from "../app/lab/models.ts";

test("optic axes give circular sections, and principal sections give the expected indices", () => {
  for (const {indices} of optics) {
    const {optic,r} = section(indices,0);
    assert.ok(Math.abs(r-indices[0])<1e-10);
    assert.ok(Math.abs(section(indices,90).r-indices[2])<1e-10);
    assert.ok(section(indices,optic).delta<1e-10);
  }
  assert.equal(section(optics[0].indices,90).delta.toFixed(3),"0.172");
  assert.ok(section(optics[3].indices,42).delta<1e-10);
});

test("QAPF preserves ratios and reports boundaries and invalid mixtures", () => {
  assert.equal(classify(0,0,0,0),null);
  assert.equal(classify(4,2,12,23),null);
  assert.equal(classify(3,0,4,3).matches[0].label,"Monzogranite");
  assert.deepEqual(classify(3,0,4,3),classify(30,0,40,30));
  assert.equal(classify(0,20,76,4).matches[0].code,"11");
  assert.equal(classify(20,0,40,40).matches.length,2);
  for (const f of fields) {
    const h=(f.top+f.bottom)/2, p=(f.left+f.right)/200;
    const feldspar=100-Math.abs(h);
    const result=classify(Math.max(h,0),Math.max(-h,0),(1-p)*feldspar,p*feldspar);
    assert.deepEqual(result.matches,[f]);
  }
});

test("enhanced shapes preserve optic axes and keep the isotropic sphere", () => {
  for (const {indices} of optics) {
    const shown=displayRadii(indices,true);
    assert.deepEqual(displayRadii(indices,false),indices);
    assert.ok(section(shown,section(indices,0).optic).delta < 1e-10);
    if (indices[0]===indices[2]) assert.deepEqual(shown,indices);
    else assert.ok(Math.max(...shown)/Math.min(...shown)>1.5);
    assert.equal(Math.sign(shown[2]-shown[0]),Math.sign(indices[2]-indices[0]));
  }
});

test("each QAPF guide entry plots an interior example in its own numbered field",()=>{
  assert.equal(new Set(fields.map(f=>f.code)).size,27);
  for(const field of fields) {
    const [q,a,p,f]=fieldExample(field);
    assert.equal(q+a+p+f,100);
    assert.deepEqual(classify(q,f,a,p).matches,[field]);
    assert.ok(fieldDescription(field).includes("%"));
  }
});

test("each survey is solvable with the displayed delays and kilometre controls", () => {
  events.forEach(([x,y],event)=>{
    readings(event).forEach(({delay,distance},i)=>{
      const [a,b]=stations[i];
      const radius=Math.round(Number(delay.toFixed(2))*kmPerSecond);
      assert.equal(radius,Math.round(distance));
      assert.ok(radius<=220);
      assert.ok(Math.abs(distance/sSpeed-distance/pSpeed-delay)<1e-10);
      assert.ok(Math.abs(Math.hypot(x-a,y-b)-radius)<1);
    });
  });
});
