import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CLASS_LEVELS } from "@/lib/utils";
import { isPklProject, PKL_DEFAULT_CLASS } from "@/lib/pkl";
import { ClassCard, FeaturedProject, ProjectCard } from "@/components/cards";
import { ProjectFilter } from "@/components/ProjectFilter";
import { GitHubOverview } from "@/components/GitHubOverview";
import { BrandIcon } from "@/components/BrandIcon";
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
    <div className="flex flex-col pb-8 pt-12 sm:pt-16">
      <header className="max-w-2xl">
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.035em] text-foreground sm:text-6xl">
          Work &amp; repositories
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
          School showcases organized by class and subject, the weekly PKL field
          journal, and personal builds in Linux kernels, IoT sensor networks,
          and CTF utilities.
        </p>
        <p className="mt-4 font-mono text-[11px] text-muted">
          {all.length} entries · {school.length} school · {repos.length} repositories
        </p>
      </header>

      <nav
        aria-label="Project sections"
        className="mt-8 flex flex-wrap items-center gap-2"
      >
        {classes.length > 0 && (
          <a
            href="#school"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            School
            <span className="font-mono text-[10px] opacity-60">
              {school.length}
            </span>
          </a>
        )}
        {repos.length > 0 && (
          <a
            href="#repositories"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            Repositories
            <span className="font-mono text-[10px] opacity-60">
              {repos.length}
            </span>
          </a>
        )}
        {localBuilds.length > 0 && (
          <a
            href="#builds"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            Builds &amp; notes
            <span className="font-mono text-[10px] opacity-60">
              {localBuilds.length}
            </span>
          </a>
        )}
      </nav>

      {classes.length > 0 && (
        <section id="school" className="mt-16 scroll-mt-24">
          <SectionRow
            title="School"
            action={
              <Link
                href="/projects/school"
                className="group inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
              >
                School archive
                <ArrowRight
                  size={13}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            }
          />
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted">
            Coursework and vocational labs from SMK Negeri 3 Jepara, grouped by
            class and subject.
          </p>

          <div className="mt-6 flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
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
            className="group mt-4 flex flex-col justify-between gap-5 rounded-2xl border border-border bg-surface p-5 transition-colors duration-200 hover:border-foreground/25 sm:flex-row sm:items-center sm:p-6"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-fill text-accent">
                <BookOpen size={18} />
              </span>
              <div>
                <p className="text-xs text-muted">
                  Kelas {PKL_DEFAULT_CLASS.toUpperCase()} · {pklPosts.length}{" "}
                  catatan
                </p>
                <h3 className="mt-1 font-display text-base font-bold tracking-tight text-foreground transition-colors group-hover:text-accent sm:text-lg">
                  Jurnal Kegiatan PKL
                </h3>
                <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-muted">
                  Catatan mingguan kegiatan lapangan, instalasi, dan pembelajaran
                  teknis selama Praktik Kerja Lapangan.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 pl-15 text-xs font-semibold text-foreground sm:pl-0">
              Lihat jurnal
              <ArrowRight
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </span>
          </Link>
        </section>
      )}

      {repos.length > 0 && (
        <section id="repositories" className="mt-20 scroll-mt-24">
          <SectionRow
            title={repoTitle}
            action={
              <div className="flex items-center gap-4">
                <a
                  href="https://github.com/naidrahiqa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
                >
                  <BrandIcon platform="github" size={13} />
                  GitHub
                  <ArrowUpRight
                    size={12}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
                <a
                  href="https://gitlab.com/naidrahiqa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
                >
                  <BrandIcon platform="gitlab" size={13} />
                  GitLab
                  <ArrowUpRight
                    size={12}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              </div>
            }
          />
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted">
            Kernels, Android tooling, IoT firmware, and web apps. Metadata is
            synced from {repoSourceText}, so languages, releases, stars, and
            topics stay current.
          </p>
          <GitHubOverview
            projects={repos}
            profile={(profile as GitHubProfile | null) ?? null}
          />
          <div className="mt-8">
            <ProjectFilter projects={repos} />
          </div>
        </section>
      )}

      {localBuilds.length > 0 && (
        <section id="builds" className="mt-20 scroll-mt-24">
          <SectionRow
            title="Builds & notes"
            action={
              <span className="font-mono text-[11px] text-muted">
                {localBuilds.length}{" "}
                {localBuilds.length === 1 ? "project" : "projects"}
              </span>
            }
          />
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted">
            Local builds, experiments, and writeups shared on Telegram.
          </p>
          {localBuilds.length === 1 ? (
            <div className="mt-6">
              <FeaturedProject project={localBuilds[0]} />
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-3.5">
      <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
        {title}
      </h2>
      {action}
    </div>
  );
}
