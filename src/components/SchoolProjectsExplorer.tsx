"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, X, ArrowRight } from "lucide-react";
import { ProjectCard } from "@/components/cards";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/types";

interface SchoolProjectsExplorerProps {
  projects: Project[];
}

const PILL_BASE =
  "inline-flex h-[30px] items-center gap-1.5 rounded-full border px-3.5 text-[11.5px] font-medium leading-none transition-colors duration-150";
const PILL_ACTIVE = "border-foreground bg-foreground text-background";
const PILL_IDLE =
  "border-border bg-surface text-muted hover:border-foreground/30 hover:text-foreground";

export function SchoolProjectsExplorer({ projects }: SchoolProjectsExplorerProps) {
  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");

  const availableSubjects = useMemo(() => {
    const pool =
      selectedClass === "all"
        ? projects
        : projects.filter((p) => p.class_level === selectedClass);
    return Array.from(new Set(pool.map((p) => p.subject).filter(Boolean))).sort();
  }, [projects, selectedClass]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (selectedClass !== "all" && p.class_level !== selectedClass) {
        return false;
      }
      if (selectedSubject !== "all" && p.subject !== selectedSubject) {
        return false;
      }
      if (search.trim()) {
        const query = search.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(query);
        const matchSubject = (p.subject || "").toLowerCase().includes(query);
        const matchDesc = (p.description || "").toLowerCase().includes(query);
        if (!matchTitle && !matchSubject && !matchDesc) {
          return false;
        }
      }
      return true;
    });
  }, [projects, selectedClass, selectedSubject, search]);

  function countForClass(id: string): number {
    if (id === "all") return projects.length;
    return projects.filter((p) => p.class_level === id).length;
  }

  const handleClassChange = (cls: string) => {
    setSelectedClass(cls);
    setSelectedSubject("all");
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: "Semua Kelas" },
            { id: "xii", label: "Kelas XII" },
            { id: "xi", label: "Kelas XI" },
            { id: "x", label: "Kelas X" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleClassChange(tab.id)}
              aria-pressed={selectedClass === tab.id}
              className={cn(
                PILL_BASE,
                selectedClass === tab.id ? PILL_ACTIVE : PILL_IDLE
              )}
            >
              {tab.label}
              <span
                className={cn(
                  "font-mono text-[10px] font-normal",
                  selectedClass === tab.id ? "opacity-75" : "opacity-60"
                )}
              >
                {countForClass(tab.id)}
              </span>
            </button>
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
            placeholder="Cari tugas atau mapel..."
            aria-label="Cari tugas sekolah"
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

      {availableSubjects.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedSubject("all")}
            aria-pressed={selectedSubject === "all"}
            className={cn(
              PILL_BASE,
              selectedSubject === "all" ? PILL_ACTIVE : PILL_IDLE
            )}
          >
            Semua Mapel
          </button>
          {availableSubjects.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() =>
                setSelectedSubject((current) => (current === sub ? "all" : sub))
              }
              aria-pressed={selectedSubject === sub}
              className={cn(
                PILL_BASE,
                selectedSubject === sub ? PILL_ACTIVE : PILL_IDLE
              )}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] leading-[14px] text-muted">
        <span>
          {filteredProjects.length} showcase
          {selectedClass !== "all" && ` · Kelas ${selectedClass.toUpperCase()}`}
          {selectedSubject !== "all" && ` · ${selectedSubject}`}
        </span>
        {selectedClass !== "all" && (
          <Link
            href={`/projects/school/${selectedClass}`}
            className="inline-flex items-center gap-1 text-[11.5px] font-sans font-medium text-muted transition-colors hover:text-foreground"
          >
            Buka direktori Kelas {selectedClass.toUpperCase()}
            <ArrowRight size={12} />
          </Link>
        )}
      </div>

      {filteredProjects.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-surface/50 p-10 text-center">
          <h3 className="font-display text-base font-semibold text-foreground">
            Tidak ada proyek yang cocok
          </h3>
          <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-[21px] text-muted">
            {search
              ? `Tidak ditemukan proyek yang cocok dengan kata kunci "${search}".`
              : "Belum ada proyek yang terdata untuk kombinasi filter ini."}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedClass("all");
              setSelectedSubject("all");
            }}
            className="mt-4 inline-flex h-10 items-center rounded-full bg-foreground px-5 text-xs font-semibold text-background transition-opacity hover:opacity-90"
          >
            Reset Semua Filter
          </button>
        </div>
      )}
    </div>
  );
}
