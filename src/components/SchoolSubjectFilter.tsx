"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { CLASS_LEVELS, cn, slugify } from "@/lib/utils";
import { SubjectRow } from "@/components/cards";

interface SubjectGroup {
  name: string;
  itemCount: number;
}

export function SchoolSubjectFilter({
  currentClass,
  groups,
}: {
  currentClass: string;
  groups: SubjectGroup[];
}) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return groups;
    const q = search.toLowerCase();
    return groups.filter((g) => g.name.toLowerCase().includes(q));
  }, [groups, search]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-fit flex-wrap items-center gap-1 rounded-full border border-border bg-surface p-1">
          {CLASS_LEVELS.map((cls) => (
            <Link
              key={cls}
              href={`/projects/school/${cls}`}
              className={cn(
                "inline-flex h-7 items-center rounded-full px-3 text-[11.5px] font-medium leading-none transition-colors",
                currentClass === cls
                  ? "bg-foreground text-background"
                  : "text-muted hover:text-foreground"
              )}
            >
              Kelas {cls.toUpperCase()}
            </Link>
          ))}
        </div>

        <div className="relative w-full sm:w-[248px]">
          <Search
            size={13}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari mapel..."
            aria-label="Cari mata pelajaran"
            className="h-9 w-full rounded-full border border-border bg-surface py-0 pl-9 pr-8 text-xs text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent/60"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-foreground"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((g) => (
          <SubjectRow
            key={slugify(g.name)}
            cls={currentClass}
            subject={g.name}
            slug={slugify(g.name)}
            itemCount={g.itemCount}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-surface/50 p-8 text-center">
          <p className="text-sm font-semibold text-foreground">
            Tidak ada mapel yang cocok dengan &quot;{search}&quot;
          </p>
          <button
            type="button"
            onClick={() => setSearch("")}
            className="mt-2 text-xs font-semibold text-accent hover:underline"
          >
            Reset pencarian
          </button>
        </div>
      )}
    </div>
  );
}
