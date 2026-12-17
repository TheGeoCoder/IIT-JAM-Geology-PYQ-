import Link from "next/link";
import { ArrowRight, Clock3, Files, LayoutGrid, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Guide } from "@/components/guide";
import { Intro } from "@/components/intro";
import { Terrain, PatternCards } from "@/components/terrain";
import { count, latestYear, marks, total, topicsFor } from "@/lib/paper";

export default function Home() {
  return (
    <>
      <section className="hero">
        <Terrain counts={Object.fromEntries(topicsFor().map(t => [t.name, t.count]))} />
        <div className="wrap relative">
          <Intro>
            <h1>IIT JAM Geology<br /><em>Mock Tests</em><span>.</span></h1>
            <p className="lead">Prepare for JAM 2027 with {total} past questions from 2005–{latestYear}. Take a timed mock or practice by topic.</p>
            <div className="facts">
              <span><Files />{count} Questions</span>
              <span><Award />{marks} Marks</span>
              <span><Clock3 />3 Hours</span>
            </div>
            <div className="hero-buttons flex flex-wrap gap-3.5">
              <Button asChild><Link href="/tests">Start Mock Test <ArrowRight size={19}/></Link></Button>
              <Button variant="outline" asChild><Link href="/topics"><LayoutGrid size={18}/> Practice by Topic</Link></Button>
            </div>
          </Intro>
        </div>
      </section>
      <section id="pattern" className="wrap pattern">
        <div className="flex items-center justify-between gap-2 mb-6">
          <h2 className="heading">Exam Pattern</h2>
          <Guide compact />
        </div>
        <PatternCards />
      </section>
    </>
  );
}
