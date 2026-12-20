"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";

const links = [
  { href: "/about", label: "About", width: "w-[62px]" },
  { href: "/projects", label: "Projects", width: "ml-7 w-[74px]" },
  { href: "/projects/school/xii/pkl", label: "Journal", width: "ml-[18px] w-[71px]" },
  { href: "/achievements", label: "Achievements", width: "ml-[21px] w-[111px]" },
  { href: "/contact", label: "Contact", width: "ml-[5px] w-[70px]" },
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
            ? "glass-strong after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border"
            : "bg-transparent"
        )}
      >
        <div className="mx-auto grid h-16 w-full max-w-[1088px] grid-cols-[1fr_auto_1fr] items-center pl-5 pr-4 sm:px-8">
          <Link
            href="/"
            className="w-fit font-display text-[15px] font-bold leading-[19px] tracking-[-0.02em] text-foreground transition-colors hover:text-accent sm:text-base"
          >
            naidrahiqa
          </Link>

          <nav className="hidden h-[38px] w-[512px] items-center rounded-full border border-border bg-surface pl-[17px] md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "inline-flex h-7 shrink-0 items-center justify-center rounded-full text-[13px] font-medium leading-4 transition-colors",
                  link.width,
                  isActive(link.href)
                    ? "bg-foreground text-background"
                    : "text-muted hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="col-start-3 flex items-center gap-2 justify-self-end sm:mr-0.5">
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
          <nav className="glass-strong border-y border-border px-5 py-3 md:hidden">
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
