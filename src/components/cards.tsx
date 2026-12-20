import Link from "next/link";
import Image from "next/image";
import { ArrowRight, GitFork, Star } from "lucide-react";
import {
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
}: {
  label: string;
  language?: string | null;
}) {
  return (
    <>
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="relative flex h-full flex-col justify-between p-4">
        <span className="min-w-0 truncate font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
          {label}
        </span>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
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
    <div className="relative h-[114px] shrink-0 overflow-hidden bg-surface-2">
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
        <GridFallback
          label={project.repo_name ?? project.subject ?? "Project"}
          language={project.language}
        />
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
      className="card-lift group flex h-full min-h-[232px] flex-col overflow-hidden rounded-2xl border border-border bg-surface hover:border-foreground/25"
    >
      <ProjectThumb project={project} />

      <div className="flex flex-1 flex-col px-[19px] pb-[11px] pt-[7px]">
        <div className="flex items-center gap-2 font-mono text-[9px] uppercase leading-[12.6px] tracking-[0.1em] text-muted">
          <span className="truncate">{meta}</span>
          {subLabel && subLabel.toLowerCase() !== meta.toLowerCase() && (
            <>
              <span className="h-px w-2.5 shrink-0 bg-border" />
              <span className="truncate">{subLabel}</span>
            </>
          )}
        </div>

        <h3 className="mt-[3.5px] line-clamp-2 font-display text-[15px] font-semibold leading-[19px] tracking-normal text-foreground transition-colors group-hover:text-accent">
          {project.title}
        </h3>

        <p className="mt-[5px] line-clamp-2 text-xs leading-[17px] text-muted">
          {project.description}
        </p>

        <span className="mt-auto inline-flex items-center gap-1.5 text-[11px] font-semibold leading-[14px] text-foreground transition-colors group-hover:text-accent">
          {cta}
          <span
            aria-hidden
            className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
          >
            →
          </span>
        </span>
      </div>
    </Link>
  );
}

export function FeaturedProject({
  project,
  variant = "default",
}: {
  project: Project;
  variant?: "default" | "compact";
}) {
  const imgSrc = resolveCover(project.cover_image);
  const meta = projectMeta(project);
  const subLabel = project.language ? project.language.split("|")[0].trim() : "";
  const compact = variant === "compact";

  return (
    <Link
      href={`/projects/${project.slug}`}
      className={`card-lift group grid overflow-hidden rounded-2xl border border-border bg-surface hover:border-foreground/25 ${
        compact
          ? "md:min-h-[250px] md:grid-cols-[460px_minmax(0,1fr)]"
          : "md:h-[300px] md:grid-cols-[560px_minmax(0,1fr)]"
      }`}
    >
      <div className="relative h-[174px] overflow-hidden bg-surface-2 sm:h-[220px] md:h-auto">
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
            />
          </div>
        )}
      </div>

      <div
        className={
          compact
            ? "flex flex-col pb-[8px] pl-[15px] pr-[26px] pt-[15px] sm:pb-[21px] sm:pl-[47px] sm:pr-[45px] sm:pt-[31px]"
            : "flex flex-col pb-[8px] pl-[15px] pr-[26px] pt-[15px] sm:pb-[39px] sm:pl-[23px] sm:pr-[48px] sm:pt-[27px]"
        }
      >
        <div className="flex items-center gap-2 font-mono text-[8.5px] uppercase leading-[12px] tracking-[0.1em] text-muted sm:text-[9.5px] sm:leading-[13px]">
          <span className="truncate">{meta}</span>
          {subLabel && subLabel.toLowerCase() !== meta.toLowerCase() && (
            <>
              <span className="h-px w-2.5 shrink-0 bg-border" />
              <span className="truncate">{subLabel}</span>
            </>
          )}
        </div>

        <h3
          className={`line-clamp-3 font-display font-bold text-foreground transition-colors group-hover:text-accent ${
            compact
              ? "mt-2 text-[20px] leading-[25px] tracking-normal sm:mt-[15px] sm:max-w-[330px] sm:text-[25px] sm:leading-[30px] sm:tracking-[-0.015em]"
              : "mt-2 text-[17px] leading-[21px] tracking-normal sm:mt-[13px] sm:text-[24px] sm:leading-[30px]"
          }`}
        >
          {project.title}
        </h3>

        <p
          className={`line-clamp-3 text-muted ${
            compact
              ? "mt-1.5 text-[13px] leading-[20px] sm:mt-4 sm:text-sm sm:leading-[23px]"
              : "mt-1.5 text-[12.5px] leading-[18px] sm:mt-4 sm:text-sm sm:leading-[23px]"
          }`}
        >
          {project.description}
        </p>

        <span
          className={`mt-auto inline-flex items-center gap-1.5 font-semibold text-foreground transition-colors group-hover:text-accent ${
            compact
              ? "pt-1.5 text-xs leading-4 sm:pt-0"
              : "pt-1.5 text-[11.5px] leading-[15px] sm:text-xs sm:leading-4"
          }`}
        >
          Open project
          <span
            aria-hidden
            className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
          >
            →
          </span>
        </span>
      </div>
    </Link>
  );
}

export function RepoCard({
  project,
  tall = false,
}: {
  project: Project;
  tall?: boolean;
}) {
  const provider = repoProvider(project.link, project.repo_name);
  const providerLabel =
    provider === "gitlab" ? "GitLab" : provider === "github" ? "GitHub" : "Repo";
  const fullName = project.repo_name ?? project.slug;
  const shortName = fullName.includes("/")
    ? fullName.slice(fullName.indexOf("/") + 1)
    : fullName;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className={`card-lift group flex h-full flex-col rounded-2xl border border-border bg-surface px-[19px] pt-[17px] hover:border-foreground/25 ${
        tall ? "min-h-[190px] pb-[15px]" : "min-h-[188px] pb-[13px]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3
          title={fullName}
          className="min-w-0 truncate font-mono text-[12.5px] font-semibold leading-[17px] tracking-[-0.01em] text-foreground transition-colors group-hover:text-accent"
        >
          {shortName}
        </h3>
        <span className="shrink-0 font-mono text-[9px] font-medium uppercase leading-[12.15px] tracking-[0.08em] text-muted">
          {providerLabel}
        </span>
      </div>

      <p className="mt-[9px] line-clamp-2 min-h-[38px] text-xs leading-[19px] text-muted">
        {project.description || "No description provided."}
      </p>

      <LanguageBar
        languages={project.repo_languages}
        fallback={project.language}
        max={4}
        className={tall ? "mt-[10px]" : "mt-1.5"}
      />

      <div
        className={`${tall ? "mt-[12px]" : "mt-[10px]"} flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] leading-[14px] text-muted`}
      >
        {project.language && (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: languageColor(project.language) }}
            />
            {project.language}
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <Star size={10} />
          {project.repo_stars ?? 0}
        </span>
        <span className="inline-flex items-center gap-1">
          <GitFork size={10} />
          {project.repo_forks ?? 0}
        </span>
      </div>

      <span className="mt-auto inline-flex items-center gap-1.5 text-[11.5px] font-semibold leading-[16px] text-foreground transition-colors group-hover:text-accent">
        View project
        <span
          aria-hidden
          className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
        >
          →
        </span>
      </span>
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
      className="group flex h-full flex-1 items-center gap-6 px-6 transition-colors hover:bg-surface-2/60 sm:gap-9 sm:px-9"
    >
      <span className="w-10 shrink-0 font-display text-[42px] font-bold uppercase leading-[44px] tracking-[-0.02em] text-foreground/20 transition-colors group-hover:text-accent sm:w-12">
        {cls}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h3 className="font-display text-base font-semibold leading-5 tracking-tight text-foreground transition-colors group-hover:text-accent">
            Kelas {cls.toUpperCase()}
          </h3>
          <span className="text-xs text-muted">
            {itemCount} {itemCount === 1 ? "project" : "projects"}
          </span>
        </div>
        {subjects.length > 0 && (
          <p className="mt-1 truncate text-[11.5px] uppercase leading-4 text-muted">
            {subjects.slice(0, 4).join(" · ")}
            {subjects.length > 4 ? ` · +${subjects.length - 4}` : ""}
          </p>
        )}
      </div>
      <span
        aria-hidden
        className="shrink-0 text-[18px] leading-5 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
      >
        ↗
      </span>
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
      className="card-lift group flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-5 py-4 hover:border-foreground/25"
    >
      <div className="min-w-0">
        <h3 className="break-words font-display text-[15px] font-semibold tracking-tight text-foreground transition-colors group-hover:text-accent">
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
  return (
    <span className="text-[11px] font-medium capitalize leading-[14px] text-muted">
      {category}
    </span>
  );
}
