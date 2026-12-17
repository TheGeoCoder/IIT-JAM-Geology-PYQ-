export type Key = string | string[] | { min: number; max: number } | { award: "all" };
export type KeyedQuestion = {
  questionNumber: number;
  topic: string;
  section: string;
  type: "MCQ" | "MSQ" | "NAT";
  marks: number;
  correctAnswer: Key;
  alternativeAnswers?: Key[];
  explanation: string | null;
  explanationStatus: string;
};
export type Responses = Record<number, string>;

export function isAnswered(type: string, value = "") {
  if (type === "NAT") return /^-?(?:\d+\.?\d*|\.\d+)$/.test(value) && Number.isFinite(Number(value));
  return type === "MSQ"
    ? /^[ABCD]{1,4}$/.test(value) && new Set(value).size === value.length
    : /^[ABCD]$/.test(value);
}

function matches(key: Key, value: string) {
  if (typeof key === "string") return value === key;
  if (Array.isArray(key)) return value.length === key.length && key.every(letter => value.includes(letter));
  if ("award" in key) return true;
  return Number(value) >= key.min && Number(value) <= key.max;
}

export function keyLabel(key: Key): string {
  if (typeof key === "string") return key;
  if (Array.isArray(key)) return key.join(", ");
  if ("award" in key) return "Marks to all";
  return key.min === key.max ? String(key.min) : [key.min, key.max].join(" to ");
}

export const keysFor = (q: KeyedQuestion) => [q.correctAnswer, ...(q.alternativeAnswers ?? [])];

export type Outcome = "correct" | "wrong" | "skipped" | "awarded";

function mark(q: KeyedQuestion, responses: Responses) {
  const value = responses[q.questionNumber] ?? "";
  const key = q.correctAnswer;
  const outcome: Outcome = typeof key === "object" && "award" in key ? "awarded"
    : !isAnswered(q.type, value) ? "skipped"
    : keysFor(q).some(k => matches(k, value)) ? "correct" : "wrong";
  // Keep exact thirds until all deductions for a group have been summed.
  const thirds = outcome === "correct" || outcome === "awarded" ? q.marks * 3
    : outcome === "wrong" && q.type === "MCQ" ? -q.marks : 0;
  return { number:q.questionNumber, section:q.section, topic:q.topic,
    marks:q.marks, outcome, thirds, answer:value,
    accepted:keysFor(q).map(keyLabel), explanation:q.explanation, status:q.explanationStatus };
}
export type ReviewItem = ReturnType<typeof mark>;

function summarize(items: ReviewItem[]) {
  const counts = { correct:0, wrong:0, skipped:0, awarded:0 };
  let earned = 0, penaltyThirds = 0, maximum = 0, bonus = 0;
  for (const item of items) {
    counts[item.outcome]++;
    maximum += item.marks;
    if (item.outcome === "awarded") bonus += item.marks;
    if (item.thirds > 0) earned += item.marks;
    else penaltyThirds -= item.thirds;
  }
  const attempted = counts.correct + counts.wrong;
  return { ...counts, earned, bonus, maximum, attempted, total:items.length,
    penalty:penaltyThirds / 3, score:(earned * 3 - penaltyThirds) / 3,
    accuracy:attempted ? Math.round(100 * counts.correct / attempted) : null };
}

export function report(paper: KeyedQuestion[], responses: Responses) {
  const review = paper.map(q => mark(q, responses));
  function groupBy(field: "topic" | "section") {
    return Array.from(new Set(review.map(row => row[field])), name => ({
      name, ...summarize(review.filter(row => row[field] === name))
    }));
  }
  return { ...summarize(review), sections:groupBy("section"),
    topics:groupBy("topic").sort((a,b) => a.name.localeCompare(b.name)), review };
}
export type Result = ReturnType<typeof report>;

export function grade(paper: KeyedQuestion[], responses: Responses) {
  const {score, correct, wrong, skipped, awarded} = report(paper, responses);
  return {score, correct, wrong, skipped, awarded};
}
