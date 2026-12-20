import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import {
  AchievementBadge,
  FeaturedProject,
  ProjectCard,
  RepoCard,
} from "@/components/cards";
import { MarkdownContent } from "@/components/MarkdownContent";
import { PDFThumbnail } from "@/components/PDFThumbnail";
import { ScrollReveal } from "@/components/ScrollReveal";
import { TextScramble } from "@/components/TextScramble";
import { Counter } from "@/components/Counter";
import { isTrustedImageHost, resolveImageUrl } from "@/lib/utils";
import { parsePklMeta } from "@/lib/pkl";
import type { Project } from "@/lib/types";

export const metadata: Metadata = {
  title: "Naidrahiqa",
  description:
    "Faqih Ardian Syah - Networking student, kernel developer, IoT builder, and cybersecurity enthusiast. School portfolio and open-source work.",
  openGraph: {
    title: "Naidrahiqa - Faqih Ardian Syah",
    description:
      "Networking student, kernel developer, IoT builder, and cybersecurity enthusiast.",
    type: "website",
    siteName: "Naidrahiqa",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Faqih Ardian Syah - Naidrahiqa",
      },
    ],
  },
};

const TECH = [
  { name: "C", desc: "Kernel & system dev" },
  { name: "Linux", desc: "Daily driver & kernel" },
  { name: "Shell", desc: "Bash & POSIX scripting" },
  { name: "Python", desc: "Tooling & exploit dev" },
  { name: "TypeScript", desc: "Modern fullstack" },
  { name: "Next.js", desc: "App router & SSR" },
  { name: "Go", desc: "Daemons & network tools" },
  { name: "Kotlin", desc: "Android tinkering" },
  { name: "Supabase", desc: "Postgres & secure auth" },
  { name: "Tailwind CSS", desc: "Interface styling" },
  { name: "Git", desc: "Workflow control" },
  { name: "Hyprland", desc: "Wayland desktop rice" },
];

const SPECS = [
  ["Based in", "Jepara, Indonesia"],
  ["Focus", "Kernel, IoT, security"],
  ["Stack", "C, Linux, TypeScript"],
  ["Status", "Open to collaborate"],
];

export default async function HomePage() {
  const supabase = await createClient();

  const [
    { data: featuredProjects },
    { data: publishedProjects },
    { data: latestRepoData },
    { data: achievements },
    { data: allAchievements },
    { data: aboutSections },
    { data: pklPosts },
  ] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("published", true)
      .eq("featured", true)
      .order("sort_order", { ascending: true })
      .limit(6),
    supabase.from("projects").select("id, category, repo_name").eq("published", true),
    supabase
      .from("projects")
      .select("*")
      .eq("published", true)
      .eq("category", "personal")
      .not("repo_name", "is", null)
      .order("repo_pushed_at", { ascending: false, nullsFirst: false })
      .limit(8),
    supabase
      .from("achievements")
      .select("*")
      .order("sort_order")
      .limit(4),
    supabase.from("achievements").select("id"),
    supabase
      .from("about_sections")
      .select("*")
      .order("sort_order")
      .limit(3),
    supabase
      .from("projects")
      .select("*")
      .eq("published", true)
      .eq("category", "school")
      .eq("subject", "PKL")
      .order("sort_order", { ascending: false })
      .limit(3),
  ]);

  const totalRepos =
    publishedProjects?.filter(
      (p) => p.category === "personal" && Boolean(p.repo_name)
    ).length ?? 0;
  const totalSchoolProjects =
    publishedProjects?.filter((p) => p.category === "school").length ?? 0;
  const totalAchievements = allAchievements?.length ?? 0;

  const latestRepos = ((latestRepoData ?? []) as Project[])
    .filter(
      (p) => p.slug !== "naidrahiqa" && p.repo_name && p.description?.trim()
    )
    .filter(
      (p, index, arr) => arr.findIndex((x) => x.title === p.title) === index
    )
    .slice(0, 3);

  const NEW_ABOUT_OVERRIDES: Record<string, string> = {
    who_am_i:
      "Hi, I'm Faqih Ardian Syah (just 'Faqih' is fine!). I'm a Network & Computer Engineering (TKJ) student from Jepara, Indonesia, with a deep fascination for low-level systems, networking, and cybersecurity. My daily routine revolves around building functional systems, breaking things to see how they tick, and documenting the journey.",
    current_focus:
      "Right now, I'm deep into custom kernel development for the Redmi 10 2022 (selene).",
    whats_next:
      "I'm always open to collaborating on challenging projects, exchanging insights with fellow developers, and building tools that genuinely solve problems.",
  };

  const resolvedAboutSections = (aboutSections && aboutSections.length > 0
    ? aboutSections.map((s) => {
        if (
          NEW_ABOUT_OVERRIDES[s.key] &&
          (s.content.includes("often just") ||
            s.content === "- Developing custom kernel for Redmi 10 2022 (selene)" ||
            s.content.includes("learning from experienced developers") ||
            s.content.includes("Learning from experienced developers"))
        ) {
          return { ...s, content: NEW_ABOUT_OVERRIDES[s.key] };
        }
        return s;
      })
    : [
        {
          id: "who_am_i",
          key: "who_am_i",
          heading: "Who I Am",
          content: NEW_ABOUT_OVERRIDES.who_am_i,
        },
        {
          id: "current_focus",
          key: "current_focus",
          heading: "Current Focus",
          content: NEW_ABOUT_OVERRIDES.current_focus,
        },
        {
          id: "whats_next",
          key: "whats_next",
          heading: "What's Next?",
          content: NEW_ABOUT_OVERRIDES.whats_next,
        },
      ]);

  let displayProjects = featuredProjects ?? [];
  if (displayProjects.length === 0) {
    const { data: fallbackProjects } = await supabase
      .from("projects")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .limit(6);
    displayProjects = fallbackProjects ?? [];
  }

  const leadProject = displayProjects[0];
  const restProjects = displayProjects.slice(1, 3);

  const [leadAbout, ...restAbout] = resolvedAboutSections;

  return (
    <div className="flex flex-col">
      {/* HERO */}
      <section className="grid gap-9 pb-9 pt-11 sm:pb-14 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-start lg:gap-12 lg:pt-[86px]">
        <div className="flex flex-col items-start">
          <h1 className="font-display text-[42px] font-bold uppercase leading-[40px] tracking-[-0.045em] text-foreground sm:text-[74px] sm:leading-[68px]">
            <span className="block">
              <TextScramble text="FAQIH" /> ARDIAN
            </span>
            <span className="block">SYAH</span>
          </h1>

          <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-16">
            <Link
              href="/projects"
              className="group inline-flex h-[42px] items-center gap-2 rounded-full bg-foreground px-6 text-[13px] font-semibold text-background transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90 active:translate-y-0 active:scale-[0.98] sm:h-[46px] sm:px-[26px] sm:text-sm"
            >
              Explore work
              <span
                aria-hidden
                className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-[42px] items-center rounded-full border border-border bg-surface px-6 text-[13px] font-semibold text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/30 active:translate-y-0 active:scale-[0.98] sm:h-[46px] sm:px-[26px] sm:text-sm"
            >
              Get in touch
            </Link>
          </div>
        </div>

        <aside aria-label="Portfolio stats">
          <ul className="flex flex-col divide-y divide-border">
            {[
              { value: totalRepos, label: "Repositories" },
              { value: totalSchoolProjects, label: "School projects" },
              { value: totalAchievements, label: "Certificates" },
            ].map((stat) => (
              <li
                key={stat.label}
                className="flex items-baseline justify-between gap-4 py-3 first:pt-0 last:pb-0 lg:py-3"
              >
                <Counter
                  target={stat.value}
                  className="tnum font-display text-[34px] font-bold leading-[38px] tracking-[-0.02em] text-foreground lg:text-[38px] lg:leading-[42px]"
                />
                <span className="font-mono text-[8.5px] font-medium uppercase leading-[11.5px] tracking-[0.09em] text-muted lg:text-[9px] lg:leading-[12px] lg:tracking-[0.11em]">
                  {stat.label}
                </span>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-border py-4 sm:grid-cols-4 sm:gap-y-0">
        {SPECS.map(([key, value]) => (
          <div key={key}>
            <dt className="font-mono text-[8.5px] font-medium uppercase tracking-[0.09em] text-muted sm:text-[9.5px] sm:tracking-[0.1em]">
              {key}
            </dt>
            <dd className="mt-1 text-xs font-semibold leading-[17px] text-foreground sm:text-[13px]">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      {/* ABOUT */}
      {resolvedAboutSections.length > 0 && (
        <section id="about" className="mt-20 sm:mt-24">
          <SectionHeading title="About" />
          {leadAbout && (
            <div className="mt-7 max-w-[780px]">
              <MarkdownContent content={leadAbout.content} variant="home-lead" />
            </div>
          )}
          {restAbout.length > 0 && (
            <div className="mt-7 grid gap-x-12 gap-y-8 sm:grid-cols-2">
              {restAbout.map((s, i) => (
                <ScrollReveal key={s.id} delay={i * 60}>
                  <article className="border-t border-border pt-4">
                    <h3 className="font-display text-[15px] font-semibold leading-[19px] tracking-tight text-foreground">
                      {s.heading}
                    </h3>
                    <div className="mt-2">
                      <MarkdownContent content={s.content} variant="home-body" />
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          )}
        </section>
      )}

      {/* STACK */}
      <section className="mt-20 sm:mt-24">
        <SectionHeading title="Stack" />
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4 sm:gap-x-6">
          {TECH.map((tech, i) => (
            <ScrollReveal key={tech.name} delay={i * 30}>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-border bg-surface-2 font-mono text-[9px] font-semibold leading-none text-muted">
                  {tech.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold leading-[18px] tracking-tight text-foreground">
                    {tech.name}
                  </p>
                  <p className="mt-0.5 text-xs leading-4 text-muted">
                    {tech.desc}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="mt-20 sm:mt-24">
        <SectionHeading
          title="Selected work"
          action={
            <Link
              href="/projects"
              className="group inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
            >
              All projects
              <span
                aria-hidden
                className="inline-block transition-transform group-hover:translate-x-0.5"
              >
                →
              </span>
            </Link>
          }
        />

        {leadProject ? (
          <div className="mt-7 flex flex-col gap-4">
            <ScrollReveal>
              <FeaturedProject project={leadProject as Project} />
            </ScrollReveal>
            {restProjects.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2">
                {restProjects.map((p, i) => (
                  <ScrollReveal key={p.id} delay={i * 60}>
                    <ProjectCard project={p as Project} />
                  </ScrollReveal>
                ))}
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            title="No projects published yet"
            description="Projects appear here as soon as they are published from the admin panel."
          />
        )}
      </section>

      {/* LATEST REPOSITORIES */}
      {latestRepos.length > 0 && (
        <section id="repositories" className="mt-20 sm:mt-24">
          <SectionHeading
            title="Latest repositories"
            action={
              <Link
                href="/projects#repositories"
                className="group inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
              >
                All repositories
                <span
                  aria-hidden
                  className="inline-block transition-transform group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
            }
          />
          <p className="mt-6 max-w-[640px] text-sm leading-[22px] text-muted">
            Recently updated open-source work, synced from GitHub and GitLab.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {latestRepos.map((repo, i) => (
              <ScrollReveal key={repo.id} delay={i * 60} className="h-full">
                <RepoCard project={repo} />
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}

      {/* FIELD NOTES */}
      {pklPosts && pklPosts.length > 0 && (
        <section id="journal" className="mt-20 sm:mt-24">
          <SectionHeading
            title="Field notes"
            action={
              <Link
                href="/projects/school/xii/pkl"
                className="group inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
              >
                All journal
                <span
                  aria-hidden
                  className="inline-block transition-transform group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
            }
          />
          <p className="mt-6 max-w-[640px] text-sm leading-[22px] text-muted">
            Weekly notes from the PKL internship: installation work, network
            surveys, and what the field actually looks like day to day.
          </p>
          <ScrollReveal>
            <div className="mt-7 flex flex-col">
              {pklPosts.map((post) => {
                const project = post as Project;
                const cover = project.cover_image
                  ? resolveImageUrl(project.cover_image)
                  : null;
                const meta = parsePklMeta(project);
                return (
                  <Link
                    key={project.id}
                    href={`/projects/${project.slug}`}
                    className="group grid grid-cols-[1fr_auto] items-start gap-5 border-t border-border py-3 transition-colors last:border-b sm:gap-8"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[9.5px] font-medium uppercase leading-[13px] tracking-[0.1em] text-muted">
                        {meta.weekLabel}
                        {meta.period ? ` · ${meta.period}` : ""}
                      </p>
                      <h3 className="mt-1.5 font-display text-[16px] font-bold leading-[20px] tracking-[-0.01em] text-foreground transition-colors group-hover:text-accent sm:text-[18px] sm:leading-[22px]">
                        {project.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 max-w-[720px] text-[12.5px] leading-[19px] text-muted">
                        {project.description}
                      </p>
                    </div>
                    {cover && (
                      <div className="relative h-[56px] w-[92px] shrink-0 overflow-hidden rounded-xl border border-border bg-surface-2 sm:h-[82px] sm:w-[180px]">
                        <Image
                          src={cover}
                          alt={project.title}
                          fill
                          sizes="(max-width: 640px) 92px, 180px"
                          unoptimized={!isTrustedImageHost(cover)}
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </ScrollReveal>
        </section>
      )}

      {/* ACHIEVEMENTS */}
      <section id="achievements" className="mt-20 sm:mt-24">
        <SectionHeading
          title="Achievements"
          action={
            <Link
              href="/achievements"
              className="group inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
            >
              View all
              <span
                aria-hidden
                className="inline-block transition-transform group-hover:translate-x-0.5"
              >
                →
              </span>
            </Link>
          }
        />

        {achievements && achievements.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {achievements.map((a, i) => (
              <ScrollReveal key={a.id} delay={i * 60}>
                <article className="card-lift flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface hover:border-foreground/25">
                  {a.certificate_url && (
                    <a
                      href={a.certificate_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block h-[118px] overflow-hidden border-b border-border bg-surface-2"
                    >
                      {a.certificate_url.toLowerCase().endsWith(".pdf") ? (
                        <PDFThumbnail
                          url={a.certificate_url}
                          className="h-full w-full"
                        />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={a.certificate_url}
                          alt={a.title}
                          className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
                        />
                      )}
                    </a>
                  )}
                  <div className="flex flex-1 flex-col p-5 pt-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <AchievementBadge category={a.category} />
                      <span className="font-mono text-[11px] leading-[14px] text-muted">
                        {a.year}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-[15px] font-semibold leading-[19px] tracking-tight text-foreground">
                      {a.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-4 text-muted">
                      {a.event}
                    </p>
                    {a.certificate_url && (
                      <a
                        href={a.certificate_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[11.5px] font-semibold leading-[15px] text-foreground transition-colors hover:text-accent"
                      >
                        <span aria-hidden>↗</span>
                        View certificate
                      </a>
                    )}
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No achievements listed yet"
            description="Competitions, trainings, and seminars will show up here once added."
          />
        )}
      </section>

      {/* CTA */}
      <ScrollReveal>
        <section className="mt-16 grid gap-8 overflow-hidden rounded-3xl bg-foreground px-7 py-9 text-background sm:mt-[70px] sm:px-11 sm:py-10 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-start lg:gap-8">
          <h2 className="max-w-[240px] font-display text-[28px] font-bold uppercase leading-[1.06] tracking-[-0.02em] sm:text-[33px] sm:leading-[35px]">
            Let&apos;s build something that lasts
          </h2>
          <div className="flex flex-col items-start">
            <p className="max-w-[390px] text-sm leading-[23px] text-background/75">
              Interested in systems programming, IoT telemetry, or
              cybersecurity? The inbox is always open for ideas and
              collaborations.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-5 sm:mt-8">
              <Link
                href="/contact"
                className="group inline-flex h-11 items-center gap-2 rounded-full border border-background/15 bg-foreground px-7 text-[13.5px] font-semibold text-background transition-all duration-300 hover:-translate-y-0.5 hover:border-background/30 active:translate-y-0 active:scale-[0.98]"
              >
                Get in touch
                <span
                  aria-hidden
                  className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
              <a
                href="https://github.com/naidrahiqa"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-background/80 transition-colors hover:text-background"
              >
                GitHub <span aria-hidden>↗</span>
              </a>
            </div>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}

function SectionHeading({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-border pb-2.5">
      <h2 className="font-display text-[28px] font-bold leading-[32px] tracking-[-0.025em] text-foreground sm:text-[30px] sm:leading-[34px]">
        {title}
      </h2>
      {action}
    </div>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mt-8 flex flex-col items-start gap-2 rounded-2xl border border-dashed border-border bg-surface/50 p-8">
      <p className="font-display text-sm font-bold text-foreground">{title}</p>
      <p className="max-w-md text-[13px] leading-relaxed text-muted">
        {description}
      </p>
    </div>
  );
}
