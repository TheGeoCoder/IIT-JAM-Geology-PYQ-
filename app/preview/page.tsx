import { notFound } from "next/navigation";
import { isYear, previewQuestions } from "@/lib/paper";
import { QuestionReader } from "./reader";

export const metadata = { title: "Paper preview" };

export default async function Preview({ searchParams }: {
  searchParams: Promise<{ topic?: string | string[]; year?: string | string[] }>
}) {
  const {topic, year: value} = await searchParams;
  if (Array.isArray(topic) || topic === "" || (value !== undefined && !isYear(value))) notFound();
  // Preserve the original unfiltered /preview link to the 2020 paper.
  const year = value ? Number(value) : topic ? undefined : 2020;
  const questions = previewQuestions(year, topic);
  if (!questions.length) notFound();
  return <QuestionReader key={String(year) + (topic ?? "")} questions={questions} topic={topic} year={year} />;
}
