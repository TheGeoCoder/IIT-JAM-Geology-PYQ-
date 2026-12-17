import { readFileSync } from "node:fs";
import { join } from "node:path";
import { report, keyLabel, keysFor, type KeyedQuestion } from "@/lib/grading";
import { isYear } from "@/lib/paper";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const bad = () => Response.json({ error: "Invalid paper or responses" }, { status: 400 });
  if (!Number.isInteger(body?.year) || body.year < 2015 || !isYear(String(body.year))) return bad();
  const path = join(process.cwd(), "DATA", "questions", body.year + ".json");
  const paper: KeyedQuestion[] = JSON.parse(readFileSync(path, "utf8"));
  const { answers, practiceQuestion } = body;
  if (practiceQuestion !== undefined) {
    const q = paper.find(item => item.questionNumber === practiceQuestion);
    if (!q) return bad();
    return Response.json({ answer: keysFor(q).map(keyLabel).join(" or "),
      explanation: q.explanation, status: q.explanationStatus });
  }
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) return bad();
  for (const [n, value] of Object.entries(answers)) {
    if (!/^(?:[1-9]|[1-5][0-9]|60)$/.test(n) || typeof value !== "string" || value.length > 24) return bad();
  }
  return Response.json(report(paper, answers), { headers: { "Cache-Control": "no-store" } });
}
