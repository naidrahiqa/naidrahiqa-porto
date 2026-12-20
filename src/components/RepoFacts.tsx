import {
  CircleDot,
  ExternalLink,
  GitBranch,
  GitCommit,
  HardDrive,
  Scale,
  Tag,
} from "lucide-react";
import { LanguageBar } from "@/components/LanguageBar";
import { CopyClone } from "@/components/CopyClone";
import { RepoExplorer } from "@/components/RepoExplorer";
import {
  formatRepoSize,
  normalizeHomepage,
  repoCloneUrl,
} from "@/lib/github-meta";
import { resolveRepoIdentity } from "@/lib/repo-explorer";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import type { Project } from "@/lib/types";

export function RepoFacts({ project }: { project: Project }) {
  const homepage = normalizeHomepage(project.repo_homepage);
  const cloneUrl = repoCloneUrl(project.link);
  const identity = resolveRepoIdentity(project);

  const facts = [
    {
      label: "License",
      value: project.repo_license ?? "-",
      icon: Scale,
    },
    {
      label: "Branch",
      value: project.repo_default_branch ?? "-",
      icon: GitBranch,
    },
    {
      label: "Open issues",
      value: String(project.repo_open_issues ?? 0),
      icon: CircleDot,
    },
    {
      label: "Size",
      value: formatRepoSize(project.repo_size_kb),
      icon: HardDrive,
    },
  ].filter((fact) => fact.value !== "-");

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-5 sm:px-6">
        <h2 className="font-display text-[15px] font-semibold leading-5 tracking-tight text-foreground">
          Repository
        </h2>
        {homepage && (
          <a
            href={homepage}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-accent hover:underline"
          >
            Live demo
            <ExternalLink size={11} />
          </a>
        )}
      </div>

      <div className="px-5 pt-4 sm:px-6">
        <LanguageBar
          languages={project.repo_languages}
          fallback={project.language}
          max={6}
          showLegend
        />
      </div>

      {facts.length > 0 && (
        <dl className="mt-4 grid grid-cols-2 gap-px border-y border-border bg-border sm:grid-cols-4">
          {facts.map((fact) => {
            const Icon = fact.icon;
            return (
              <div key={fact.label} className="min-w-0 bg-surface px-5 py-3.5 sm:px-6">
                <dt className="flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase leading-[13px] tracking-[0.08em] text-muted sm:text-[9.5px]">
                  <Icon size={11} />
                  {fact.label}
                </dt>
                <dd className="mt-1.5 truncate text-[13px] font-semibold leading-4 text-foreground">
                  {fact.value}
                </dd>
              </div>
            );
          })}
        </dl>
      )}

      {(project.repo_release_tag || project.repo_last_commit || cloneUrl) && (
        <div className="flex flex-col gap-3 px-5 py-4 sm:px-6">
          {project.repo_release_tag && (
            <div className="flex flex-wrap items-center gap-2">
              <Tag size={12} className="shrink-0 text-accent" />
              <span className="text-xs font-semibold text-foreground">
                Latest release
              </span>
              <span className="font-mono text-[11px] text-muted">
                {project.repo_release_tag}
              </span>
              {project.repo_release_at && (
                <span className="font-mono text-[10.5px] text-muted">
                  · {formatDate(project.repo_release_at)}
                </span>
              )}
              {project.repo_release_url && (
                <a
                  href={project.repo_release_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline"
                >
                  Open
                  <ExternalLink size={10} />
                </a>
              )}
            </div>
          )}

          {project.repo_last_commit && (
            <div className="flex items-start gap-2">
              <GitCommit size={12} className="mt-0.5 shrink-0 text-muted" />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium leading-[18px] text-foreground">
                  {project.repo_last_commit}
                </p>
                {project.repo_last_commit_at && (
                  <p className="mt-0.5 font-mono text-[10px] leading-[14px] text-muted">
                    last commit {formatRelativeTime(project.repo_last_commit_at)}
                  </p>
                )}
              </div>
            </div>
          )}

          {cloneUrl && <CopyClone url={cloneUrl} />}
        </div>
      )}

      {identity && (
        <div className="px-5 pb-5 sm:px-6 sm:pb-6">
          <RepoExplorer identity={identity} />
        </div>
      )}
    </section>
  );
}
