"use client";

import { useRouter } from "next/navigation";

export function YearFilter({ year, years }: { year?: number; years: number[] }) {
  const router = useRouter();
  return <label className="flex items-center gap-3 font-semibold text-sm">
    Paper
    <select value={year ?? ""} className="border border-outline rounded-xl bg-surface px-3 py-3 min-w-36"
      onChange={e => router.push(e.target.value ? "/topics?year=" + e.target.value : "/topics")}>
      <option value="">All years</option>
      {years.map(y => <option value={y} key={y}>{y}</option>)}
    </select>
  </label>;
}
