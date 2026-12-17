"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "./ui/button";
import { Guide } from "./guide";

const nav = [
  ["/", "Home"], ["/tests", "Mock Tests"], ["/topics", "Topic Practice"], ["/lab", "Visual Lab"], ["/#pattern", "Exam Pattern"]
];

function toggleTheme() {
  const root = document.documentElement;
  const value = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = value;
  try { localStorage.setItem("strata-theme", value); } catch { /* session only */ }
}

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const [pattern, setPattern] = useState(false);
  useEffect(() => {
    const update = () => setPattern((document.getElementById("pattern")?.getBoundingClientRect().top ?? Infinity) < window.innerHeight * .58 && window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [path]);

  return (
    <header className="site-header" onKeyDown={e => {
      if (open && e.key === "Escape") { setOpen(false); menu.current?.focus(); }
    }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div className="wrap header-row">
        <Link href="/" aria-label="Strata home" className="brand" onClick={() => setOpen(false)}>
          <span aria-hidden="true" />Strata
        </Link>
        <div className="header-actions flex items-center gap-1 sm:gap-4">
          <Button size="icon" variant="ghost" aria-label="Toggle light and dark mode" onClick={toggleTheme}>
            <Moon className="moon" size={20} /><Sun className="sun" size={20} />
          </Button>
          <Guide />
          <Button size="icon" variant="ghost" ref={menu} className="menu-toggle" aria-expanded={open}
            aria-controls="navigation" aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button>
        </div>
        <nav id="navigation" data-open={open} aria-label="Main">
          {nav.map(([url, label]) => (
            <Link key={url} href={url} onClick={() => setOpen(false)}
              aria-current={(pattern ? "/#pattern" : path) === url ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
