import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  CircleDot,
  GitFork,
  Scale,
  Star,
  Tag,
  Trophy,
  GraduationCap,
  MessageSquare,
} from "lucide-react";
import {
  formatRelativeTime,
  isTrustedImageHost,
  languageColor,
  resolveImageUrl,
} from "@/lib/utils";
import { LanguageBar } from "@/components/LanguageBar";
import { isTelegramUrl, repoProvider } from "@/lib/github-meta";
import type { Project, Achievement } from "@/lib/types";

function resolveCover(cover: string | null | undefined): string | null {
  if (!cover) return null;
  return resolveImageUrl(cover) || null;
}

function GridFallback({
  label,
  language,
  stars,
}: {
  label: string;
  language?: string | null;
  stars?: number | null;
}) {
  return (
    <>
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div className="relative flex h-full flex-col justify-between p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0 truncate font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {label}
          </span>
          {(stars ?? 0) > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-muted">
              <Star size={11} />
              {stars}
            </span>
          )}
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: language
                ? languageColor(language)
                : "var(--muted)",
            }}
          />
          {language?.split("|")[0].trim() || "Source"}
        </span>
      </div>
    </>
  );
}

function projectMeta(project: Project): string {
  if (project.category === "school") return project.subject || "School";
  if (isTelegramUrl(project.link)) return "Telegram";
  if (!project.repo_name) return "Local build";
  return "Open source";
}

function ProjectThumb({ project }: { project: Project }) {
  const imgSrc = resolveCover(project.cover_image);

  return (
    <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-surface-2">
      {imgSrc ? (
        <Image
          src={imgSrc}
          alt={project.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          unoptimized={!isTrustedImageHost(imgSrc)}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <>
          <GridFallback
            label={project.repo_name ?? project.subject ?? "Project"}
            language={project.language}
            stars={project.repo_stars}
          />
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <span className="line-clamp-2 text-center font-display text-lg font-bold tracking-tight text-foreground/75">
              {project.title}
            </span>
          </div>
        </>
      )}
    </div>
  );
}

export function ProjectCard({
  project,
  cta = "Open project",
}: {
  project: Project;
  cta?: string;
}) {
  const meta = projectMeta(project);
  const subLabel = project.language ? project.language.split("|")[0].trim() : "";

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors duration-200 hover:border-foreground/25"
    >
      <ProjectThumb project={project} />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          <span>{meta}</span>
          {subLabel && subLabel.toLowerCase() !== meta.toLowerCase() && (
            <>
              <span className="h-px w-3 bg-border" />
              <span>{subLabel}</span>
            </>
          )}
        </div>

        <h3 className="mt-2 font-display text-[15px] font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-accent">
          {project.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted">
          {project.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
            {cta}
            <ArrowRight
              size={13}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </span>
          {project.repo_name && (
            <span className="flex items-center gap-2 font-mono text-[10px] text-muted">
              <span className="inline-flex items-center gap-1">
                <Star size={11} />
                {project.repo_stars ?? 0}
              </span>
              <span className="inline-flex items-center gap-1">
                <GitFork size={11} />
                {project.repo_forks ?? 0}
              </span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function FeaturedProject({ project }: { project: Project }) {
  const imgSrc = resolveCover(project.cover_image);
  const meta = projectMeta(project);
  const subLabel = project.language ? project.language.split("|")[0].trim() : "";

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group grid overflow-hidden rounded-2xl border border-border bg-surface transition-colors duration-200 hover:border-foreground/25 md:grid-cols-[1.25fr_1fr]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-2 md:aspect-auto md:min-h-[320px]">
        {imgSrc ? (
          <Image
            src={imgSrc}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, 55vw"
            unoptimized={!isTrustedImageHost(imgSrc)}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0">
            <GridFallback
              label={project.repo_name ?? project.subject ?? "Project"}
              language={project.language}
              stars={project.repo_stars}
            />
          </div>
        )}
      </div>

      <div className="flex flex-col p-6 sm:p-8">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          <span>{meta}</span>
          {subLabel && subLabel.toLowerCase() !== meta.toLowerCase() && (
            <>
              <span className="h-px w-3 bg-border" />
              <span>{subLabel}</span>
            </>
          )}
        </div>

        <h3 className="mt-3 font-display text-xl font-bold leading-tight tracking-tight text-foreground transition-colors group-hover:text-accent sm:text-2xl">
          {project.title}
        </h3>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
          {project.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
            Open project
            <ArrowRight
              size={13}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </span>
          {project.repo_name && (
            <span className="flex items-center gap-2 font-mono text-[10px] text-muted">
              <span className="inline-flex items-center gap-1">
                <Star size={11} />
                {project.repo_stars ?? 0}
              </span>
              <span className="inline-flex items-center gap-1">
                <GitFork size={11} />
                {project.repo_forks ?? 0}
              </span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function RepoCard({ project }: { project: Project }) {
  const pushed = project.repo_pushed_at ?? project.updated_at;
  const topics = project.repo_topics ?? [];
  const provider = repoProvider(project.link, project.repo_name);
  const providerLabel =
    provider === "gitlab" ? "GitLab" : provider === "github" ? "GitHub" : null;
  const status = project.repo_archived
    ? "Archived"
    : project.repo_is_fork
      ? "Fork"
      : null;
  const badge = [providerLabel, status].filter(Boolean).join(" / ") || "Public";
  const fullName = project.repo_name ?? project.slug;
  const shortName = fullName.includes("/")
    ? fullName.slice(fullName.indexOf("/") + 1)
    : fullName;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-5 transition-colors duration-200 hover:border-foreground/25"
    >
      <div className="flex items-start justify-between gap-3">
        <h3
          title={fullName}
          className="min-w-0 break-words font-mono text-[13px] font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-accent"
        >
          {shortName}
        </h3>
        <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
          {badge}
        </span>
      </div>

      <p className="mt-2.5 line-clamp-2 min-h-[2.6em] text-[13px] leading-relaxed text-muted">
        {project.description || "No description provided."}
      </p>

      <LanguageBar
        languages={project.repo_languages}
        fallback={project.language}
        max={4}
        className="mt-4"
      />

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10px] text-muted">
        {project.language && (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: languageColor(project.language) }}
            />
            {project.language}
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <Star size={11} />
          {project.repo_stars ?? 0}
        </span>
        <span className="inline-flex items-center gap-1">
          <GitFork size={11} />
          {project.repo_forks ?? 0}
        </span>
        {(project.repo_open_issues ?? 0) > 0 && (
          <span className="inline-flex items-center gap-1">
            <CircleDot size={11} />
            {project.repo_open_issues}
          </span>
        )}
        {project.repo_license && (
          <span className="inline-flex items-center gap-1">
            <Scale size={11} />
            {project.repo_license}
          </span>
        )}
        {project.repo_release_tag && (
          <span className="inline-flex items-center gap-1">
            <Tag size={11} />
            {project.repo_release_tag}
          </span>
        )}
        {pushed && <span>updated {formatRelativeTime(pushed)}</span>}
      </div>

      {topics.length > 0 && (
        <p className="mt-3 truncate font-mono text-[10px] text-muted/90">
          {topics.slice(0, 3).join(" · ")}
        </p>
      )}

      <div className="mt-auto flex items-center gap-1.5 pt-5 text-xs font-semibold text-foreground transition-colors group-hover:text-accent">
        View project
        <ArrowRight
          size={12}
          className="transition-transform duration-200 group-hover:translate-x-1"
        />
      </div>
    </Link>
  );
}

export function ClassCard({
  cls,
  subjects,
  itemCount,
}: {
  cls: string;
  subjects: string[];
  itemCount: number;
}) {
  return (
    <Link
      href={`/projects/school/${cls}`}
      className="group flex items-center gap-4 px-5 py-5 transition-colors hover:bg-surface-2/60 sm:gap-6 sm:px-6"
    >
      <span className="w-14 shrink-0 font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-foreground/15 transition-colors group-hover:text-accent sm:w-20 sm:text-5xl">
        {cls}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <h3 className="font-display text-base font-bold tracking-tight text-foreground transition-colors group-hover:text-accent sm:text-lg">
            Kelas {cls.toUpperCase()}
          </h3>
          <span className="text-xs text-muted">
            {itemCount} {itemCount === 1 ? "project" : "projects"}
          </span>
        </div>
        {subjects.length > 0 && (
          <p className="mt-1.5 truncate text-xs text-muted">
            {subjects.slice(0, 4).join(" · ")}
            {subjects.length > 4 ? ` · +${subjects.length - 4}` : ""}
          </p>
        )}
      </div>
      <ArrowUpRight
        size={17}
        className="shrink-0 text-muted transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
      />
    </Link>
  );
}

export function SubjectRow({
  cls,
  subject,
  slug,
  itemCount,
}: {
  cls: string;
  subject: string;
  slug: string;
  itemCount: number;
}) {
  return (
    <Link
      href={`/projects/school/${cls}/${slug}`}
      className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-5 py-4 transition-colors duration-200 hover:border-foreground/25"
    >
      <div className="min-w-0">
        <h3 className="break-words font-display text-[15px] font-bold tracking-tight text-foreground transition-colors group-hover:text-accent">
          {subject}
        </h3>
        <p className="mt-0.5 text-xs text-muted">
          {itemCount} {itemCount === 1 ? "showcase" : "showcases"}
        </p>
      </div>
      <ArrowRight
        size={16}
        className="shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-accent"
      />
    </Link>
  );
}

export function AchievementBadge({
  category,
}: {
  category: Achievement["category"];
}) {
  const icons: Record<Achievement["category"], typeof Trophy> = {
    competition: Trophy,
    training: GraduationCap,
    seminar: MessageSquare,
  };
  const Icon = icons[category] ?? MessageSquare;
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium capitalize text-muted">
      <Icon size={12} />
      <span>{category}</span>
    </span>
  );
}
