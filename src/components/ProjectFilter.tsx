"use client";

import { useState } from "react";
import { RepoCard } from "@/components/cards";
import { BrandIcon } from "@/components/BrandIcon";
import { repoProvider, type RepoProvider } from "@/lib/github-meta";
import { cn, languageColor } from "@/lib/utils";
import type { Project } from "@/lib/types";

const ALL = "All";
const PAGE_SIZE = 9;

const PILL_BASE =
  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-150";
const PILL_ACTIVE = "border-foreground bg-foreground text-background";
const PILL_IDLE =
  "border-border bg-surface text-muted hover:border-foreground/30 hover:text-foreground";

export function ProjectFilter({ projects }: { projects: Project[] }) {
  const [providerFilter, setProviderFilter] = useState<"all" | RepoProvider>(
    "all"
  );
  const [active, setActive] = useState(ALL);
  const [showAll, setShowAll] = useState(false);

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

  const languages = Array.from(
    new Set(providerScoped.map((p) => p.language).filter(Boolean))
  ).sort();

  const filtered =
    active === ALL
      ? providerScoped
      : providerScoped.filter((p) => p.language === active);

  const countFor = (lang: string) =>
    lang === ALL
      ? providerScoped.length
      : providerScoped.filter((p) => p.language === lang).length;

  const visible = showAll ? filtered : filtered.slice(0, PAGE_SIZE);
  const remaining = filtered.length - visible.length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {showProviderTabs && (
          <>
            <button
              type="button"
              onClick={() => {
                setProviderFilter("all");
                setActive(ALL);
                setShowAll(false);
              }}
              aria-pressed={providerFilter === "all"}
              className={cn(
                PILL_BASE,
                providerFilter === "all" ? PILL_ACTIVE : PILL_IDLE
              )}
            >
              All sources
              <span className="font-mono text-[10px] opacity-60">
                {projects.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setProviderFilter("github");
                setActive(ALL);
                setShowAll(false);
              }}
              aria-pressed={providerFilter === "github"}
              className={cn(
                PILL_BASE,
                providerFilter === "github" ? PILL_ACTIVE : PILL_IDLE
              )}
            >
              <BrandIcon platform="github" size={12} />
              GitHub
              <span className="font-mono text-[10px] opacity-60">
                {githubCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setProviderFilter("gitlab");
                setActive(ALL);
                setShowAll(false);
              }}
              aria-pressed={providerFilter === "gitlab"}
              className={cn(
                PILL_BASE,
                providerFilter === "gitlab" ? PILL_ACTIVE : PILL_IDLE
              )}
            >
              <BrandIcon platform="gitlab" size={12} />
              GitLab
              <span className="font-mono text-[10px] opacity-60">
                {gitlabCount}
              </span>
            </button>
            <span className="mx-1 hidden h-4 w-px bg-border sm:block" />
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
                setShowAll(false);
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
              <span className="font-mono text-[10px] opacity-60">
                {countFor(lang)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((project) => (
          <RepoCard key={project.id} project={project} />
        ))}
      </div>

      {remaining > 0 && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-foreground/30 active:scale-[0.98]"
          >
            Show {remaining} more
            <span className="font-mono text-[10px] text-muted">
              {visible.length}/{filtered.length}
            </span>
          </button>
        </div>
      )}

      {showAll && filtered.length > PAGE_SIZE && (
        <div className="flex justify-center">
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

      {filtered.length === 0 && (
        <p className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">
          No repositories in this language yet.
        </p>
      )}
    </div>
  );
}
