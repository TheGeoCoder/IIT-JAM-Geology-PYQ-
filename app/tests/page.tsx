import Link from "next/link";
import { ArrowUpRight, LayoutGrid, LibraryBig, ScrollText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LatestResultLink } from "../results/latest";
import { Guide } from "@/components/guide";
import { catalog, total } from "@/lib/paper";

export const metadata = { title: "Mock Tests" };

function Collection({ practice }: { practice: boolean }) {
  const papers = catalog.filter(p => p.practice === practice);
  const Icon = practice ? ScrollText : LibraryBig;
  return (
    <section className="mt-10" id={practice ? "practice" : "mocks"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex gap-3 items-center text-xl sm:text-2xl font-bold tracking-tight">
          <Icon size={24} className="text-accent" />
          {practice ? "Practice archive" : "Full papers"}
        </h2>
        {!practice && <Guide compact />}
      </div>
      <p className="text-muted mt-2 mb-5">
        {practice ? "2005–2014 · Earlier formats include written questions. Practice only, without answer keys."
          : `2015–${papers[0].year} · Each paper has 60 questions for 100 marks. Choose a timed mock or practice with the answer key.`}
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
        {papers.map(({ year, count, marks, gap }) => (
          <Link key={year} href={(practice ? "/preview?year=" : "/mock?year=") + year}
            className="paper-tile group rounded-2xl border border-line bg-ink/[.02] p-4 sm:p-6 hover:border-accent hover:bg-accent/5 transition">
            <div className="flex items-center justify-between">
              <h3 className="font-bold tracking-tight text-2xl">{year}</h3>
              <ArrowUpRight size={20} className="text-accent transition-transform group-hover:translate-x-0.5" />
            </div>
            <p className="text-sm mt-2 text-muted">{count} questions{!practice && <span className="block sm:inline"> · {marks} marks</span>}</p>
            {gap && <p className="text-xs font-semibold mt-3 text-ink">{gap}</p>}
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function Tests() {
  return <div className="wrap subpage archive">
    <div className="archive-cover flex flex-wrap items-center gap-5 justify-between">
      <div>
        <p className="kicker">IIT JAM · Geology (GG)</p>
        <h1 className="page-title">Mock Tests</h1>
        <p className="mt-3 text-muted">{catalog.length} papers · {total} questions · Choose a year to begin.</p>
      </div>
      <Button asChild variant="outline"><Link href="/topics"><LayoutGrid size={18}/> Practice by Topic</Link></Button>
    </div>
    <LatestResultLink/>
    <Collection practice={false} />
    <Collection practice />
  </div>;
}
