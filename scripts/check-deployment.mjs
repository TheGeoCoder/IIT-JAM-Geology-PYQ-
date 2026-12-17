// Smoke test a deployment without adding visits or sending feedback.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const site = new URL(process.argv[2] || "http://127.0.0.1:3000");
const assets = new Set(readdirSync("public", { recursive: true })
  .map(file => "/" + file.replaceAll("\\", "/")));
const diagrams = [];
let questions = 0;
for (let year = 2005; year <= 2025; year++) {
  const folder = year < 2015 ? "practice" : "questions";
  const rows = JSON.parse(readFileSync(`DATA/${folder}/${year}.json`, "utf8"));
  questions += rows.length;
  for (const { imageUrl } of rows) {
    if (!imageUrl) continue;
    assert(assets.has(imageUrl), `Missing asset or incorrect case: ${imageUrl}`);
    diagrams.push(imageUrl);
  }
}
console.log(`Verified ${questions} questions and ${diagrams.length} image references locally.`);

async function check(path, status, body) {
  const response = await fetch(new URL(path, site), {
    signal: AbortSignal.timeout(30000),
    ...(body && {
      method: "POST", headers: { "content-type": "application/json", origin: site.origin },
      body: JSON.stringify(body)
    })
  });
  assert.equal(response.status, status, `${path} returned HTTP ${response.status}`);
  return response;
}
for (const path of ["/", "/tests", "/mock?year=2025", "/preview?year=2005",
  "/topics", "/lab", "/feedback", "/privacy", "/admin"]) {
  const page = await check(path, 200);
  const html = await page.text();
  assert.match(html, /<title>[^<]*Strata/i, path);
  if (path === "/tests") {
    for (let year = 2005; year <= 2025; year++) {
      const href = `/${year < 2015 ? "preview" : "mock"}?year=${year}`;
      assert.ok(html.includes(`href="${href}"`), `Missing paper link: ${href}`);
    }
  }
}
for (const path of [diagrams[0], diagrams.at(-1)]) {
  const image = await check(path, 200);
  assert.match(image.headers.get("content-type"), /^image\//);
  await image.body.cancel();
}
await check("/api/admin", 401);
await check("/api/feedback", 400, {message: ""});
await check("/api/usage", 400, {metric: "invalid"});
for (const year of [2015, 2020, 2025]) {
  const result = await (await check("/api/score", 200, {year, answers: {}})).json();
  assert.equal(result.total, 60);
  assert.equal(result.maximum, 100);
  assert.equal(result.attempted, 0);
}
console.log(`Passed public pages, sample diagrams, access control, input validation and scoring on ${site.origin}.`);
