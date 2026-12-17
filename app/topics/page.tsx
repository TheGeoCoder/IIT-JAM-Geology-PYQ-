import { ArrowUpRight, Earth, Gem, Mountain, Waves, Pickaxe, Shell, Layers3, FoldVertical, Map } from "lucide-react";
import Link from "next/link";
import { catalog, isYear, topicsFor } from "@/lib/paper";
import { notFound } from "next/navigation";
import { YearFilter } from "./year-filter";

export const metadata = { title: "Topic Practice" };

const icons: Record<string, typeof Gem> = {
  "Applied Geology": Map, "Economic Geology": Pickaxe, Geomorphology: Waves, Mineralogy: Gem,
  Palaeontology: Shell, Petrology: Mountain, Stratigraphy: Layers3, "Structural Geology": FoldVertical,
  "The Planet Earth": Earth
};

export default async function Topics({ searchParams }: {
  searchParams: Promise<{ year?: string | string[] }>
}) {
  const { year: value } = await searchParams;
  if (value !== undefined && !isYear(value)) notFound();
  const year = value ? Number(value) : undefined;
  const topics = topicsFor(year);
  return <div className="wrap subpage">
    <p className="kicker">IIT JAM · Geology (GG)</p>
    <h1 className="page-title">Topic Practice</h1>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
      <p className="text-muted">Choose a topic to preview questions {year ? "from " + year : "across 2005–" + catalog[0].year}.</p>
      <YearFilter year={year} years={catalog.map(p => p.year)} />
    </div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
      {topics.map(({name, count}) => {
        const Icon = icons[name] ?? Gem;
        return <Link key={name} href={{pathname: "/preview", query: year ? {topic: name, year} : {topic: name}}}
          className="topic-tile flex items-center gap-4 rounded-2xl border border-line p-5 sm:p-6 transition hover:border-accent hover:bg-accent/5">
          <span className="rounded-xl p-3 bg-accent/10 text-accent"><Icon size={24}/></span>
          <div className="grow"><h2 className="font-bold text-lg">{name}</h2>
            <p className="text-sm text-muted">{count} {count === 1 ? "question" : "questions"}</p></div>
          <ArrowUpRight className="text-accent" size={18}/>
        </Link>;
      })}
    </div>
  </div>;
}
