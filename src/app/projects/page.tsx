import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { CLASS_LEVELS } from "@/lib/utils";
import { isPklProject, PKL_DEFAULT_CLASS } from "@/lib/pkl";
import { ClassCard, FeaturedProject, ProjectCard } from "@/components/cards";
import { ProjectFilter } from "@/components/ProjectFilter";
import { GitHubOverview } from "@/components/GitHubOverview";
import { repoProvider } from "@/lib/github-meta";
import type { GitHubProfile, Project } from "@/lib/types";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "School showcases, weekly PKL journal, and personal open-source repositories by Faqih Ardian Syah.",
};

export default async function ProjectsPage() {
  const supabase = await createClient();

  const [{ data: projects }, { data: profile }] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
    supabase.from("github_profile").select("*").eq("id", 1).maybeSingle(),
  ]);

  const all = (projects ?? []) as Project[];
  const school = all.filter((p) => p.category === "school");
  const pklPosts = school.filter((p) => isPklProject(p));
  const personal = all.filter((p) => p.category === "personal");
  const repos = personal.filter((p) => Boolean(p.repo_name));
  const localBuilds = personal.filter((p) => !p.repo_name);

  const hasGitHub = repos.some(
    (p) => repoProvider(p.link, p.repo_name) === "github"
  );
  const hasGitLab = repos.some(
    (p) => repoProvider(p.link, p.repo_name) === "gitlab"
  );
  const repoTitle =
    hasGitHub && hasGitLab
      ? "Repositories"
      : hasGitLab
        ? "From GitLab"
        : "From GitHub";
  const repoSourceText =
    hasGitHub && hasGitLab
      ? "GitHub and GitLab"
      : hasGitLab
        ? "GitLab"
        : "GitHub";

  const classes = CLASS_LEVELS.map((cls) => {
    const items = school.filter(
      (p) => p.class_level === cls && !isPklProject(p)
    );
    const subjectSet = new Set(items.map((p) => p.subject).filter(Boolean));
    return {
      cls,
      items,
      subjects: [...subjectSet].sort(),
    };
  }).filter((c) => c.items.length > 0 || c.cls === PKL_DEFAULT_CLASS);

  return (
    <div className="flex flex-col pb-8 pt-12 sm:pt-[68px]">
      <header>
        <h1 className="font-display text-[40px] font-bold leading-[1.04] tracking-[-0.035em] text-foreground sm:text-[56px] sm:leading-[62px]">
          Work &amp; repositories
        </h1>
        <p className="mt-4 max-w-[610px] text-[15px] leading-6 text-muted">
          School showcases organized by class and subject, the weekly PKL field{" "}
          <br className="hidden sm:inline" />
          journal, and personal builds in Linux kernels, IoT sensor networks,
          and CTF{" "}
          <br className="hidden sm:inline" />
          utilities.
        </p>
        <p className="mt-3 font-mono text-[11px] leading-[15px] text-muted">
          {all.length} entries · {school.length} school · {repos.length}{" "}
          repositories
        </p>
      </header>

      <nav
        aria-label="Project sections"
        className="mt-[21px] flex flex-wrap items-center gap-2"
      >
        {classes.length > 0 && (
          <a
            href="#school"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-[11.5px] font-medium leading-none text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            School
            <span className="font-mono text-[10px] font-normal opacity-60">
              {school.length}
            </span>
          </a>
        )}
        {repos.length > 0 && (
          <a
            href="#repositories"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-[11.5px] font-medium leading-none text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            Repositories
            <span className="font-mono text-[10px] font-normal opacity-60">
              {repos.length}
            </span>
          </a>
        )}
        {localBuilds.length > 0 && (
          <a
            href="#builds"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-[11.5px] font-medium leading-none text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            Builds &amp; notes
            <span className="font-mono text-[10px] font-normal opacity-60">
              {localBuilds.length}
            </span>
          </a>
        )}
      </nav>

      {classes.length > 0 && (
        <section id="school" className="mt-[62px] scroll-mt-24">
          <SectionRow
            title="School"
            action={
              <Link
                href="/projects/school"
                className="group inline-flex items-center gap-1.5 text-xs font-medium leading-[16px] text-muted transition-colors hover:text-foreground"
              >
                School archive
                <span
                  aria-hidden
                  className="inline-block transition-transform group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
            }
          />
          <p className="mt-[19px] max-w-[650px] text-sm leading-[22px] text-muted">
            Coursework and vocational labs from SMK Negeri 3 Jepara, grouped by
            class and subject.
          </p>

          <div className="mt-5 flex h-[189px] flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {classes.map((c) => (
              <ClassCard
                key={c.cls}
                cls={c.cls}
                itemCount={c.items.length}
                subjects={c.subjects}
              />
            ))}
          </div>

          <Link
            href={`/projects/school/${PKL_DEFAULT_CLASS}/pkl`}
            className="group mt-[19px] flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface px-6 py-[18px] transition-colors duration-200 hover:border-foreground/25 sm:h-[96px] sm:min-h-0 sm:flex-row sm:items-center sm:gap-6 sm:py-0 sm:pl-[23px]"
          >
            <div className="flex min-w-0 items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-fill font-mono text-[9px] font-semibold leading-none tracking-[0.02em] text-accent">
                PKL
              </span>
              <div className="min-w-0">
                <p className="text-xs leading-4 text-muted">
                  Kelas {PKL_DEFAULT_CLASS.toUpperCase()} · {pklPosts.length}{" "}
                  catatan
                </p>
                <h3 className="mt-1 font-display text-[17px] font-bold leading-[21px] tracking-normal text-foreground transition-colors group-hover:text-accent">
                  Jurnal Kegiatan PKL
                </h3>
                <p className="mt-1 truncate text-xs leading-4 text-muted">
                  Catatan mingguan kegiatan lapangan, instalasi, dan pembelajaran
                  teknis selama Praktik Kerja Lapangan.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold leading-4 text-foreground">
              Lihat jurnal
              <span
                aria-hidden
                className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </span>
          </Link>
        </section>
      )}

      {repos.length > 0 && (
        <section id="repositories" className="mt-[52px] scroll-mt-24">
          <SectionRow
            title={repoTitle}
            action={
              <div className="flex items-center gap-4">
                <a
                  href="https://github.com/naidrahiqa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-foreground"
                >
                  GitHub <span aria-hidden>↗</span>
                </a>
                <a
                  href="https://gitlab.com/naidrahiqa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-foreground"
                >
                  GitLab <span aria-hidden>↗</span>
                </a>
              </div>
            }
          />
          <p className="mt-[19px] max-w-[650px] text-sm leading-[22px] text-muted">
            Kernels, Android tooling, IoT firmware, and web apps. Metadata is
            synced from {repoSourceText}, so languages, releases, stars, and
            topics stay current.
          </p>
          <GitHubOverview
            projects={repos}
            profile={(profile as GitHubProfile | null) ?? null}
          />
          <div className="mt-[26px]">
            <ProjectFilter projects={repos} />
          </div>
        </section>
      )}

      {localBuilds.length > 0 && (
        <section id="builds" className="mt-14 scroll-mt-24">
          <SectionRow
            title="Builds & notes"
            action={
              <span className="text-xs font-medium text-muted">
                {localBuilds.length}{" "}
                {localBuilds.length === 1 ? "project" : "projects"}
              </span>
            }
          />
          <p className="mt-[19px] text-sm leading-[22px] text-muted">
            Local builds, experiments, and writeups shared on Telegram.
          </p>
          {localBuilds.length === 1 ? (
            <div className="mt-5">
              <FeaturedProject project={localBuilds[0]} variant="compact" />
            </div>
          ) : (
            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {localBuilds.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </section>
      )}

      {all.length === 0 && (
        <p className="mt-16 rounded-2xl border border-dashed border-border bg-surface/50 p-8 text-center text-sm text-muted">
          No projects yet.
        </p>
      )}
    </div>
  );
}

function SectionRow({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-border pb-2.5">
      <h2 className="font-display text-[28px] font-bold leading-[32.2px] tracking-[-0.025em] text-foreground">
        {title}
      </h2>
      {action ? (
        <span className="relative -top-[3px] shrink-0 text-xs leading-[16px]">
          {action}
        </span>
      ) : null}
    </div>
  );
}
