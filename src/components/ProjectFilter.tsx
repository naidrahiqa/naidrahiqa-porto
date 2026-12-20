"use client";

import { useState } from "react";
import { ArrowUpDown, ChevronDown, Search, X } from "lucide-react";
import { RepoCard } from "@/components/cards";
import { repoProvider, type RepoProvider } from "@/lib/github-meta";
import { cn, languageColor } from "@/lib/utils";
import type { Project } from "@/lib/types";

const ALL = "All";
const PAGE_SIZE = 9;

type SortKey = "latest" | "stars" | "name";

const PILL_BASE =
  "inline-flex h-[30px] items-center gap-1.5 rounded-full border px-3.5 text-[11.5px] font-medium leading-none transition-colors duration-150";
const PILL_ACTIVE = "border-foreground bg-foreground text-background";
const PILL_IDLE =
  "border-border bg-surface text-muted hover:border-foreground/30 hover:text-foreground";

function toTime(value: string | null | undefined): number {
  if (!value) return 0;
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
}

export function ProjectFilter({ projects }: { projects: Project[] }) {
  const [providerFilter, setProviderFilter] = useState<"all" | RepoProvider>(
    "all"
  );
  const [active, setActive] = useState(ALL);
  const [showAll, setShowAll] = useState(false);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("latest");

  const githubCount = projects.filter(
    (p) => repoProvider(p.link, p.repo_name) === "github"
  ).length;
  const gitlabCount = projects.filter(
    (p) => repoProvider(p.link, p.repo_name) === "gitlab"
  ).length;
  const showProviderTabs = githubCount > 0 && gitlabCount > 0;

  const providerScoped =
    providerFilter === "all"
      ? projects
      : projects.filter(
          (p) => repoProvider(p.link, p.repo_name) === providerFilter
        );

  const query = search.trim().toLowerCase();
  const queryScoped = query
    ? providerScoped.filter((project) =>
        [
          project.repo_name,
          project.title,
          project.description,
          project.language,
          ...(project.repo_topics ?? []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query)
      )
    : providerScoped;

  const languages = Array.from(
    new Set(providerScoped.map((p) => p.language).filter(Boolean))
  ).sort();

  const filtered =
    active === ALL
      ? queryScoped
      : queryScoped.filter((p) => p.language === active);

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "stars") {
      const diff = (b.repo_stars ?? 0) - (a.repo_stars ?? 0);
      if (diff !== 0) return diff;
      return (
        toTime(b.repo_pushed_at ?? b.updated_at) -
        toTime(a.repo_pushed_at ?? a.updated_at)
      );
    }
    if (sort === "name") {
      return (a.repo_name ?? a.title).localeCompare(b.repo_name ?? b.title);
    }
    return (
      toTime(b.repo_pushed_at ?? b.updated_at) -
      toTime(a.repo_pushed_at ?? a.updated_at)
    );
  });

  const countFor = (lang: string) =>
    lang === ALL
      ? queryScoped.length
      : queryScoped.filter((p) => p.language === lang).length;

  const visible = showAll ? sorted : sorted.slice(0, PAGE_SIZE);
  const remaining = sorted.length - visible.length;

  function resetPaging() {
    setShowAll(false);
  }

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-[288px]">
          <Search
            size={14}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetPaging();
            }}
            placeholder="Search repositories..."
            aria-label="Search repositories"
            className="h-9 w-full rounded-full border border-border bg-surface py-0 pl-10 pr-8 text-xs text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent/60"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                resetPaging();
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-foreground"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="relative w-full sm:w-[168px]">
          <ArrowUpDown
            size={12}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as SortKey);
              resetPaging();
            }}
            aria-label="Sort repositories"
            className="h-9 w-full appearance-none rounded-full border border-border bg-surface py-0 pl-10 pr-9 text-xs font-medium text-foreground outline-none transition-colors focus:border-accent/60"
          >
            <option value="latest">Latest update</option>
            <option value="stars">Most stars</option>
            <option value="name">Name A-Z</option>
          </select>
          <ChevronDown
            size={12}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {showProviderTabs && (
          <>
            <button
              type="button"
              onClick={() => {
                setProviderFilter("all");
                setActive(ALL);
                resetPaging();
              }}
              aria-pressed={providerFilter === "all"}
              className={cn(
                PILL_BASE,
                providerFilter === "all" ? PILL_ACTIVE : PILL_IDLE
              )}
            >
              All sources
              <span
                className={cn(
                  "font-mono text-[10px] font-normal",
                  providerFilter === "all" ? "opacity-75" : "opacity-60"
                )}
              >
                {projects.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setProviderFilter("github");
                setActive(ALL);
                resetPaging();
              }}
              aria-pressed={providerFilter === "github"}
              className={cn(
                PILL_BASE,
                providerFilter === "github" ? PILL_ACTIVE : PILL_IDLE
              )}
            >
              GitHub
              <span
                className={cn(
                  "font-mono text-[10px] font-normal",
                  providerFilter === "github" ? "opacity-75" : "opacity-60"
                )}
              >
                {githubCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setProviderFilter("gitlab");
                setActive(ALL);
                resetPaging();
              }}
              aria-pressed={providerFilter === "gitlab"}
              className={cn(
                PILL_BASE,
                providerFilter === "gitlab" ? PILL_ACTIVE : PILL_IDLE
              )}
            >
              GitLab
              <span
                className={cn(
                  "font-mono text-[10px] font-normal",
                  providerFilter === "gitlab" ? "opacity-75" : "opacity-60"
                )}
              >
                {gitlabCount}
              </span>
            </button>
          </>
        )}

        {[ALL, ...languages].map((lang) => {
          const isActive = active === lang;
          return (
            <button
              key={lang}
              type="button"
              onClick={() => {
                setActive(lang);
                resetPaging();
              }}
              aria-pressed={isActive}
              className={cn(PILL_BASE, isActive ? PILL_ACTIVE : PILL_IDLE)}
            >
              {lang !== ALL && (
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: languageColor(lang) }}
                />
              )}
              {lang}
              <span
                className={cn(
                  "font-mono text-[10px] font-normal",
                  isActive ? "opacity-75" : "opacity-60"
                )}
              >
                {countFor(lang)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-[23px]">
        {visible.map((project) => (
          <RepoCard key={project.id} project={project} />
        ))}
      </div>

      {remaining > 0 && (
        <div className="mt-[30px] flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="inline-flex h-[38px] items-center gap-3 rounded-full border border-border bg-surface px-6 text-[11.5px] font-semibold text-foreground transition-colors hover:border-foreground/30 active:scale-[0.98]"
          >
            Show {remaining} more
            <span className="font-mono text-[10px] font-normal text-muted">
              {visible.length}/{sorted.length}
            </span>
          </button>
        </div>
      )}

      {showAll && sorted.length > PAGE_SIZE && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setShowAll(false);
              document
                .getElementById("repositories")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="text-xs font-medium text-muted transition-colors hover:text-foreground"
          >
            Show less
          </button>
        </div>
      )}

      {sorted.length === 0 && (
        <p className="mt-5 rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">
          No repositories match{query ? ` "${search.trim()}"` : ""} in this
          filter.
        </p>
      )}
    </div>
  );
}
