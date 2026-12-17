import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { AnalyticsPreference } from "@/components/usage";
import { creator } from "@/lib/creator";
import "../community.css";

export const metadata={title:"Privacy & analytics"};
export default function Privacy(){
  return <article className="wrap community privacy-page">
    <p className="kicker"><ShieldCheck size={17}/> Strata · Updated 17 December 2026</p>
    <h1>Privacy <em>policy</em><span>.</span></h1>
    <p>Strata is an independent study resource run by {creator.name}. You can study, take tests and explore the Visual Lab without signing up.</p>
    <AnalyticsPreference/>
    <h2>What the site counts</h2>
    <p>By default, Strata adds to daily totals for page views, visits by screen size, mock and practice starts and finishes by paper year, lesson opens and quick checks attempted. These counts help me see which resources students use. They don’t include answers, scores, names, IP addresses, unique visitor IDs, search terms or recordings of your screen.</p>
    <p>One flag in tab storage prevents repeated visit counts during navigation. It contains no ID. Switching analytics off applies to future activity in this browser. Strata also respects Global Privacy Control and Do Not Track. Existing counts are grouped together, so I cannot look up one person’s activity.</p>
    <h2>Tests and browser storage</h2>
    <p>Your browser saves your theme, motion and analytics preferences and unfinished tests on this device. The latest result is held in tab storage. When you submit a test, Strata sends the paper year and your answers to the server to calculate your score. Practice solutions use the year and question number. The scoring service does not keep a history of your responses.</p>
    <p>On a shared device, close the tab and clear site data when you finish. Clearing site data removes saved attempts and preferences, including your analytics choice.</p>
    <h2>Feedback and access</h2>
    <p>If you send <Link href="/feedback">feedback</Link>, the owner’s inbox stores your note, category, optional star rating and date, plus an internal message ID and review status. Feedback works even if analytics is off. Please leave out identifying details. I use notes to check corrections, fix issues and plan lessons.</p>
    <p>Only the owner dashboard displays feedback and analytics. Owner sign-in uses a restricted session cookie for up to four hours. Students do not need a login cookie.</p>
    <h2>Storage and retention</h2>
    <p>Strata uses its own server for collection. The local version stores data in SQLite. The hosted configuration uses Supabase. The dashboard keeps 90 days of daily counts and 180 days of feedback, with older data cleared on the next database activity. I can remove individual notes earlier.</p>
    <p>Hosting and database providers may process technical information such as network addresses in their operational logs. Those logs are separate from the analytics shown here. External links open sites with their own privacy policies.</p>
    <h2>Questions or removal requests</h2>
    <p>Contact <a href={creator.social.LinkedIn} target="_blank" rel="noreferrer">{creator.name} on LinkedIn</a> or use the feedback form. To ask for a note to be removed, include its approximate date and a short, distinctive phrase. Anonymous notes may be difficult to identify.</p>
  </article>;
}
