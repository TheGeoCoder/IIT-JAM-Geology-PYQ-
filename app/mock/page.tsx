import { notFound } from "next/navigation";
import { catalog, isYear, previewQuestions } from "@/lib/paper";
import { Mock } from "./mock";
import "./mock.css";

export const metadata = { title: "Geology mock test" };

export default async function MockPage({searchParams}: {
  searchParams: Promise<{year?: string | string[]}>
}) {
  const {year = "2020"} = await searchParams;
  if (!isYear(year) || Number(year) < 2015) notFound();
  return <Mock key={year} year={Number(year)} questions={previewQuestions(Number(year))}
    years={catalog.filter(p => !p.practice).map(p => p.year)} />;
}
