"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, BookOpen, X } from "lucide-react";
import { sections } from "@/lib/exam";
import { Button } from "./ui/button";

export function Guide({ compact = false }: { compact?: boolean }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        {compact ? (
          <button className="inline-flex items-center gap-1.5 font-semibold text-accent text-sm sm:text-base hover:underline py-2">
            <span className="hidden sm:inline">View marking scheme</span>
            <span className="sm:hidden">Marking</span><ArrowUpRight size={17} />
          </button>
        ) : (
          <Button variant="outline" size="sm" className="guide-trigger">
            <BookOpen size={17} /> Exam Guide
          </Button>
        )}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/45 z-40 backdrop-blur-xs" />
        <Dialog.Content aria-describedby="guide-summary" className="guide fixed inset-0 m-auto h-fit max-h-[90dvh] w-[92%] max-w-xl z-50 rounded-2xl bg-surface p-6 sm:p-9 overflow-auto shadow-xl">
          <Dialog.Title className="heading pr-9">Exam guide</Dialog.Title>
          <Dialog.Description id="guide-summary" className="text-muted mt-2">
            IIT JAM Geology (GG) · 3 hours · 100 marks
          </Dialog.Description>
          <Dialog.Close asChild>
            <Button aria-label="Close guide" size="icon" variant="ghost" className="absolute right-4 top-4"><X size={20} /></Button>
          </Dialog.Close>
          <p className="my-5">All three sections are compulsory. Unanswered questions earn zero marks.</p>
          {sections.map(s => (
            <section className="border-t border-line py-4" key={s.id}>
              <h3 className="font-bold text-accent">{s.id} · {s.title} ({s.type})</h3>
              <p className="text-sm font-semibold mt-1">{s.breakdown}</p>
              <p className="text-muted mt-1 text-sm leading-relaxed">{s.rule}</p>
            </section>
          ))}
          <p className="rounded-xl p-4 bg-ink/5 text-sm">The timed exam runs continuously and submits automatically after three hours. A calculator is available on screen.</p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
