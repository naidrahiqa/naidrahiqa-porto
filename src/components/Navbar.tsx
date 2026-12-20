"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";

const links = [
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/projects/school/xii/pkl", label: "Journal" },
  { href: "/achievements", label: "Achievements" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => setScrolled(!entry.isIntersecting),
      { threshold: 0 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const activeHref = links
    .filter((link) =>
      link.href === "/" ? pathname === "/" : pathname.startsWith(link.href)
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  const isActive = (href: string) => href === activeHref;

  return (
    <>
      <div ref={sentinelRef} className="absolute top-0 h-px w-full" />
      <header
        className={cn(
          "sticky top-0 z-50 transition-colors duration-200",
          scrolled
            ? "glass-strong border-b border-border"
            : "border-b border-transparent bg-transparent"
        )}
      >
        <div className="mx-auto flex h-16 w-full max-w-[1088px] items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            className="font-display text-[15px] font-bold tracking-[-0.02em] text-foreground transition-colors hover:text-accent sm:text-base"
          >
            naidrahiqa
          </Link>

          <nav className="hidden h-[38px] items-center gap-0.5 rounded-full border border-border bg-surface px-[5px] md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-[5px] text-[13px] font-medium leading-[18px] transition-colors",
                  isActive(link.href)
                    ? "bg-foreground text-background"
                    : "text-muted hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:border-foreground/25 md:hidden"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? (
                <X size={16} />
              ) : (
                <span aria-hidden className="flex flex-col items-center gap-[3px]">
                  <span className="h-0.5 w-4 bg-current" />
                  <span className="h-0.5 w-4 bg-current" />
                  <span className="h-0.5 w-4 bg-current" />
                </span>
              )}
            </button>
          </div>
        </div>

        {open && (
          <nav className="glass-strong border-t border-border px-5 py-3 md:hidden">
            <div className="mx-auto flex w-full max-w-[1088px] flex-col gap-0.5 sm:px-3">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={cn(
                    "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive(link.href)
                      ? "bg-foreground text-background"
                      : "text-muted hover:bg-surface-2 hover:text-foreground"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
