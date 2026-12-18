import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  GitFork,
  Star,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  formatDate,
  formatRelativeTime,
  languageColor,
  slugify,
} from "@/lib/utils";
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
  const isLocalBuild =
    resolvedProject.category === "personal" && !resolvedProject.repo_name;
  const externalLinkLabel = resolvedProject.link
    ? linkActionLabel(resolvedProject.link)
    : null;
  const hasActionBar = Boolean(resolvedProject.link || repoHomepage);

  const barButtonBase =
    "inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold transition-all duration-200 active:scale-[0.98]";

  return (
    <div
      className={`mx-auto flex flex-col gap-8 pt-12 sm:pt-16 ${
        isRepoProject
          ? "max-w-4xl"
          : isLocalBuild
            ? "max-w-3xl"
            : "max-w-2xl"
      } ${hasActionBar ? "pb-24 md:pb-0" : ""}`}
    >
      {/* Back */}
      <Link
        href={backHref}
        className="inline-flex w-fit items-center gap-2 text-sm text-muted transition-colors hover:text-accent"
      >
        <ArrowLeft size={14} />
        {backLabel}
      </Link>

      {/* Header */}
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
          {isPkl && pklMeta ? (
            <>
              <span className="font-semibold text-accent">
                {pklMeta.weekLabel}
              </span>
              <span className="h-3 w-px bg-border" />
              <span>
                PKL · Kelas{" "}
                {(resolvedProject.class_level || PKL_DEFAULT_CLASS).toUpperCase()}
              </span>
            </>
          ) : (
            <>
              <span className="font-medium capitalize text-accent">
                {resolvedProject.category}
              </span>
              {resolvedProject.category === "school" &&
                resolvedProject.class_level && (
                  <>
                    <span className="h-3 w-px bg-border" />
                    <span>Kelas {resolvedProject.class_level.toUpperCase()}</span>
                  </>
                )}
              {resolvedProject.category === "school" &&
                resolvedProject.subject && (
                  <>
                    <span className="h-3 w-px bg-border" />
                    <span>{resolvedProject.subject}</span>
                  </>
                )}
              {resolvedProject.language && (
                <>
                  <span className="h-3 w-px bg-border" />
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: languageColor(resolvedProject.language),
                      }}
                    />
                    {resolvedProject.language}
                  </span>
                </>
              )}
            </>
          )}
          {resolvedProject.repo_is_fork && (
            <>
              <span className="h-3 w-px bg-border" />
              <span>Fork</span>
            </>
          )}
          {resolvedProject.repo_archived && (
            <>
              <span className="h-3 w-px bg-border" />
              <span>Archived</span>
            </>
          )}
        </div>
        <h1 className="font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-foreground sm:text-4xl">
          {resolvedProject.title}
        </h1>
        {resolvedProject.description && (
          <p className="max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
            {resolvedProject.description}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] text-muted">
          {isPkl && pklMeta ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={12} />
                {pklMeta.period ?? formatDate(resolvedProject.created_at)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={12} />
                {pklMeta.readingTimeMinutes} menit baca
              </span>
            </>
          ) : (
            <time>{formatDate(resolvedProject.created_at)}</time>
          )}
          {resolvedProject.repo_name && (
            <span className="inline-flex items-center gap-1">
              <Star size={12} />
              {resolvedProject.repo_stars ?? 0}
            </span>
          )}
          {resolvedProject.repo_name && (
            <span className="inline-flex items-center gap-1">
              <GitFork size={12} />
              {resolvedProject.repo_forks ?? 0}
            </span>
          )}
          {resolvedProject.repo_pushed_at && (
            <span>
              updated {formatRelativeTime(resolvedProject.repo_pushed_at)}
            </span>
          )}
          {resolvedProject.link && externalLinkLabel && (
            <a
              href={resolvedProject.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-accent hover:underline"
            >
              <ExternalLink size={13} />
              {externalLinkLabel}
            </a>
          )}
          {repoHomepage && (
            <a
              href={repoHomepage}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-accent hover:underline"
            >
              <ExternalLink size={13} />
              Live demo
            </a>
          )}
        </div>
        {(resolvedProject.repo_topics?.length ?? 0) > 0 && (
          <p className="font-mono text-[11px] text-muted">
            {resolvedProject.repo_topics.join(" · ")}
          </p>
        )}
      </header>

      {resolvedProject.repo_name && (
        <RepoFacts project={resolvedProject as Project} />
      )}

      {/* Layout content */}
      <ProjectLayout
        project={resolvedProject as Project}
        media={resolvedMedia as ProjectMedia[]}
      />

      {/* PKL Prev/Next Week Navigation */}
      {isPkl && (prevPkl || nextPkl) && (
        <nav
          aria-label="Navigasi jurnal mingguan PKL"
          className="mt-4 grid gap-4 border-t border-border pt-8 sm:grid-cols-2"
        >
          {prevPkl ? (
            <Link
              href={`/projects/${prevPkl.project.slug}`}
              className="group flex flex-col rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-foreground/25"
            >
              <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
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
              <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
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

      {/* Mobile action bar */}
      {hasActionBar && (
        <div
          role="group"
          aria-label="Project actions"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 px-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md md:hidden"
        >
          <div className="mx-auto flex w-full max-w-3xl items-center gap-2">
            {repoHomepage && (
              <a
                href={repoHomepage}
                target="_blank"
                rel="noopener noreferrer"
                className={`${barButtonBase} bg-foreground text-background hover:-translate-y-0.5 hover:opacity-90`}
              >
                <ExternalLink size={14} className="shrink-0" />
                <span className="truncate">Live demo</span>
              </a>
            )}
            {resolvedProject.link && externalLinkLabel && (
              <a
                href={resolvedProject.link}
                target="_blank"
                rel="noopener noreferrer"
                className={`${barButtonBase} ${
                  repoHomepage
                    ? "border border-border bg-surface text-foreground hover:-translate-y-0.5 hover:border-foreground/30"
                    : "bg-foreground text-background hover:-translate-y-0.5 hover:opacity-90"
                }`}
              >
                <ExternalLink size={14} className="shrink-0" />
                <span className="truncate">{externalLinkLabel}</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
