import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, GitFork, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatRelativeTime, slugify } from "@/lib/utils";
import {
  isPklProject,
  isPklSubjectSlug,
  parsePklMeta,
  PKL_DEFAULT_CLASS,
} from "@/lib/pkl";
import { ProjectLayout } from "@/components/ProjectLayout";
import { RepoFacts } from "@/components/RepoFacts";
import { linkActionLabel, normalizeHomepage } from "@/lib/github-meta";
import type { Project, ProjectMedia } from "@/lib/types";

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("title, description")
    .eq("slug", slug)
    .eq("published", true)
    .single();

  return {
    title: data?.title ?? "Project",
    description: data?.description || undefined,
  };
}

export default async function ProjectDetailPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single();

  if (!project) notFound();

  const { data: media } = await supabase
    .from("project_media")
    .select("*")
    .eq("project_id", project.id)
    .order("sort_order");

  const resolvedProject = project as Project;
  const resolvedMedia = (media ?? []) as ProjectMedia[];
  const isPkl = isPklProject(resolvedProject);
  const pklMeta = isPkl ? parsePklMeta(resolvedProject) : null;

  let prevPkl: { project: Project; weekLabel: string } | null = null;
  let nextPkl: { project: Project; weekLabel: string } | null = null;

  if (isPkl) {
    const targetClass = resolvedProject.class_level || PKL_DEFAULT_CLASS;
    const { data: siblingData } = await supabase
      .from("projects")
      .select("*")
      .eq("published", true)
      .eq("category", "school")
      .eq("class_level", targetClass)
      .order("sort_order", { ascending: true });

    const pklSiblings = ((siblingData ?? []) as Project[])
      .filter((p) => isPklSubjectSlug(p.subject))
      .map((p) => ({
        project: p,
        meta: parsePklMeta(p),
      }))
      .sort((a, b) => {
        if (
          a.meta.weekNumber !== null &&
          b.meta.weekNumber !== null &&
          a.meta.weekNumber !== b.meta.weekNumber
        ) {
          return a.meta.weekNumber - b.meta.weekNumber;
        }
        const sortDiff = (a.project.sort_order ?? 0) - (b.project.sort_order ?? 0);
        if (sortDiff !== 0) return sortDiff;
        return (
          new Date(a.project.created_at).getTime() -
          new Date(b.project.created_at).getTime()
        );
      });

    const currentIndex = pklSiblings.findIndex(
      (item) => item.project.id === resolvedProject.id
    );
    if (currentIndex > 0) {
      const prev = pklSiblings[currentIndex - 1];
      prevPkl = { project: prev.project, weekLabel: prev.meta.weekLabel };
    }
    if (currentIndex >= 0 && currentIndex < pklSiblings.length - 1) {
      const next = pklSiblings[currentIndex + 1];
      nextPkl = { project: next.project, weekLabel: next.meta.weekLabel };
    }
  }

  const backHref = isPkl
    ? `/projects/school/${resolvedProject.class_level || PKL_DEFAULT_CLASS}/pkl`
    : resolvedProject.category === "school" && resolvedProject.class_level
      ? resolvedProject.subject
        ? `/projects/school/${resolvedProject.class_level}/${slugify(resolvedProject.subject)}`
        : `/projects/school/${resolvedProject.class_level}`
      : "/projects";
  const backLabel = isPkl
    ? "Jurnal Kegiatan PKL"
    : resolvedProject.category === "school" && resolvedProject.class_level
      ? resolvedProject.subject
        ? resolvedProject.subject
        : `Kelas ${resolvedProject.class_level.toUpperCase()}`
      : "Projects";

  const repoHomepage = normalizeHomepage(resolvedProject.repo_homepage);
  const isRepoProject = Boolean(resolvedProject.repo_name);
  const externalLinkLabel = resolvedProject.link
    ? linkActionLabel(resolvedProject.link)
    : null;
  const hasActionBar = Boolean(resolvedProject.link || repoHomepage);

  const categoryLabel = resolvedProject.category;
  const descriptor = isRepoProject
    ? resolvedProject.language || "Open source"
    : resolvedProject.language || "Local build";

  return (
    <div
      className={`mx-auto flex w-full max-w-[768px] flex-col pt-[38px] sm:pt-[52px] ${
        hasActionBar ? "pb-28 md:pb-16" : "pb-16"
      }`}
    >
      <Link
        href={backHref}
        className="inline-flex w-fit items-center text-[13px] leading-[17px] text-muted transition-colors hover:text-foreground sm:text-sm sm:leading-[18px]"
      >
        ← {backLabel}
      </Link>

      <header className="mt-[17px] flex flex-col sm:mt-[22px]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] leading-[15px] sm:text-xs sm:leading-4">
          {isPkl && pklMeta ? (
            <>
              <span className="font-semibold text-accent">
                {pklMeta.weekLabel}
              </span>
              <span className="h-1 w-1 rounded-full bg-muted" />
              <span className="text-muted">
                PKL · Kelas{" "}
                {(resolvedProject.class_level || PKL_DEFAULT_CLASS).toUpperCase()}
              </span>
            </>
          ) : (
            <>
              <span className="font-semibold capitalize text-accent">
                {categoryLabel}
              </span>
              {resolvedProject.category === "school" ? (
                <>
                  <span className="h-1 w-1 rounded-full bg-muted" />
                  <span className="text-muted">
                    {[
                      resolvedProject.class_level
                        ? `Kelas ${resolvedProject.class_level.toUpperCase()}`
                        : null,
                      resolvedProject.subject,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </>
              ) : (
                <>
                  <span className="h-1 w-1 rounded-full bg-muted" />
                  <span className="text-muted">{descriptor}</span>
                </>
              )}
            </>
          )}
          {resolvedProject.repo_is_fork && (
            <>
              <span className="h-1 w-1 rounded-full bg-muted" />
              <span className="text-muted">Fork</span>
            </>
          )}
          {resolvedProject.repo_archived && (
            <>
              <span className="h-1 w-1 rounded-full bg-muted" />
              <span className="text-muted">Archived</span>
            </>
          )}
        </div>

        <h1 className="mt-[9px] font-display text-[28px] font-bold leading-[31px] tracking-[-0.02em] text-foreground sm:mt-3 sm:text-[38px] sm:leading-[44px] sm:tracking-[-0.025em]">
          {resolvedProject.title}
        </h1>

        {resolvedProject.description && (
          <p className="mt-[14px] max-w-[700px] text-[13.5px] leading-[21px] text-muted sm:mt-4 sm:text-base sm:leading-[26px]">
            {resolvedProject.description}
          </p>
        )}

        <div className="mt-[15px] flex flex-wrap items-end gap-x-5 gap-y-1.5 sm:mt-5">
          {isPkl && pklMeta ? (
            <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] leading-[14px] text-muted sm:text-[11px] sm:leading-[15px]">
              <span>{pklMeta.period ?? formatDate(resolvedProject.created_at)}</span>
              <span>{pklMeta.readingTimeMinutes} menit baca</span>
            </span>
          ) : (
            <time className="font-mono text-[10.5px] leading-[14px] text-muted sm:text-[11px] sm:leading-[15px]">
              {formatDate(resolvedProject.created_at)}
            </time>
          )}

          {resolvedProject.repo_name && (
            <>
              <span className="inline-flex items-center gap-1 font-mono text-[10.5px] leading-[14px] text-muted sm:text-[11px] sm:leading-[15px]">
                <Star size={11} />
                {resolvedProject.repo_stars ?? 0}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[10.5px] leading-[14px] text-muted sm:text-[11px] sm:leading-[15px]">
                <GitFork size={11} />
                {resolvedProject.repo_forks ?? 0}
              </span>
              {resolvedProject.repo_pushed_at && (
                <span className="font-mono text-[10.5px] leading-[14px] text-muted sm:text-[11px] sm:leading-[15px]">
                  updated {formatRelativeTime(resolvedProject.repo_pushed_at)}
                </span>
              )}
            </>
          )}

          {resolvedProject.link && externalLinkLabel && (
            <a
              href={resolvedProject.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold leading-4 text-accent transition-colors hover:text-accent/80 sm:text-xs sm:leading-[17px]"
            >
              <span aria-hidden>↗</span>
              {externalLinkLabel}
            </a>
          )}
          {repoHomepage && (
            <a
              href={repoHomepage}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold leading-4 text-accent transition-colors hover:text-accent/80 sm:text-xs sm:leading-[17px]"
            >
              <span aria-hidden>↗</span>
              Live demo
            </a>
          )}
        </div>

        {(resolvedProject.repo_topics?.length ?? 0) > 0 && (
          <p className="mt-2 font-mono text-[11px] text-muted">
            {resolvedProject.repo_topics.join(" · ")}
          </p>
        )}
      </header>

      <div className="mt-5 flex flex-col gap-8 sm:mt-[19px]">
        {resolvedProject.repo_name && (
          <RepoFacts project={resolvedProject as Project} />
        )}

        <ProjectLayout
          project={resolvedProject as Project}
          media={resolvedMedia as ProjectMedia[]}
        />

        {isPkl && (prevPkl || nextPkl) && (
          <nav
            aria-label="Navigasi jurnal mingguan PKL"
            className="mt-2 grid gap-4 border-t border-border pt-8 sm:grid-cols-2"
          >
            {prevPkl ? (
              <Link
                href={`/projects/${prevPkl.project.slug}`}
                className="group flex flex-col rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-foreground/25"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase leading-[14px] tracking-[0.08em] text-muted">
                  <ArrowLeft
                    size={12}
                    className="transition-transform group-hover:-translate-x-0.5"
                  />
                  Sebelumnya · {prevPkl.weekLabel}
                </span>
                <span className="mt-2 font-display text-sm font-bold tracking-tight text-foreground transition-colors group-hover:text-accent">
                  {prevPkl.project.title}
                </span>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextPkl && (
              <Link
                href={`/projects/${nextPkl.project.slug}`}
                className="group flex flex-col items-end rounded-2xl border border-border bg-surface p-5 text-right transition-colors hover:border-foreground/25"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase leading-[14px] tracking-[0.08em] text-muted">
                  Selanjutnya · {nextPkl.weekLabel}
                  <ArrowRight
                    size={12}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </span>
                <span className="mt-2 font-display text-sm font-bold tracking-tight text-foreground transition-colors group-hover:text-accent">
                  {nextPkl.project.title}
                </span>
              </Link>
            )}
          </nav>
        )}
      </div>

      {hasActionBar && (
        <div
          role="group"
          aria-label="Project actions"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background px-5 pb-[calc(2.25rem+env(safe-area-inset-bottom))] pt-[17px] md:hidden"
        >
          <div className="mx-auto flex w-full max-w-[768px] items-center gap-2">
            {resolvedProject.link && externalLinkLabel ? (
              <a
                href={resolvedProject.link}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-[13.5px] font-semibold transition-transform active:scale-[0.98] ${
                  repoHomepage
                    ? "border border-border bg-surface text-foreground"
                    : "bg-foreground text-background"
                }`}
              >
                <span aria-hidden>↗</span>
                <span className="truncate">{externalLinkLabel}</span>
              </a>
            ) : repoHomepage ? (
              <a
                href={repoHomepage}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground px-4 text-[13.5px] font-semibold text-background transition-transform active:scale-[0.98]"
              >
                <span aria-hidden>↗</span>
                <span className="truncate">Live demo</span>
              </a>
            ) : null}
            {resolvedProject.link && repoHomepage && (
              <a
                href={repoHomepage}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground px-4 text-[13.5px] font-semibold text-background transition-transform active:scale-[0.98]"
              >
                <span aria-hidden>↗</span>
                <span className="truncate">Live demo</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
