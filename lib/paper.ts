import { readFileSync } from "node:fs";
import { join } from "node:path";
import sources from "@/scripts/archive_sources.json";

type PublicQuestion = {
  id: string;
  year: number;
  questionNumber: number;
  questionText: string;
  marks: number;
  type: "MCQ" | "MSQ" | "NAT" | "Written" | "Fill";
  topic: string;
  options: Record<string, string> | null;
  imageUrl?: string;
  imageIncludesText?: boolean;
  sourcePages?: number[];
  sectionNumber?: number;
  transcription?: "PDF" | "OCR";
};

// Only these fields cross the server/client boundary. Never spread the key or explanations.
function publicRecord(q: PublicQuestion): PublicQuestion {
  const { id, year, questionNumber, questionText, marks, type, topic, options,
    imageUrl, imageIncludesText, sourcePages, sectionNumber, transcription } = q;
  return { id, year, questionNumber, questionText, marks, type, topic, options,
    imageUrl, imageIncludesText, sourcePages, sectionNumber, transcription };
}

const years = Object.keys(sources).map(Number).sort((a, b) => b - a);
export const latestYear = years[0];
const missing: Record<number, string> = {
  2007: "Q31–44 missing from the source PDF",
  2009: "Q9–14 missing from the source PDF"
};
const papers = years.map(year => {
  const practice = year < 2015;
  const path = join(process.cwd(), "DATA", practice ? "practice" : "questions", year + ".json");
  const items: PublicQuestion[] = JSON.parse(readFileSync(path, "utf8"));
  return { year, practice, gap: missing[year], questions: items.map(publicRecord) };
});

export const catalog = papers.map(({year, practice, gap, questions}) => ({
  year, practice, gap, count: questions.length,
  marks: questions.reduce((total, q) => total + q.marks, 0)
}));
export const total = catalog.reduce((sum, p) => sum + p.count, 0);
export const { count, marks } = catalog[0];

export function isYear(input: string | string[] | undefined): input is string {
  return typeof input === "string" && years.some(y => String(y) === input);
}
export function previewQuestions(year?: number, topic?: string) {
  return papers.filter(p => !year || p.year === year)
    .flatMap(p => p.questions).filter(q => !topic || topic === q.topic);
}
export function topicsFor(year?: number) {
  const questions = previewQuestions(year);
  return [...new Set(questions.map(q => q.topic))].sort().map(name => ({
    name, count: questions.filter(q => q.topic === name).length
  }));
}
export type PreviewQuestions = PublicQuestion[];
