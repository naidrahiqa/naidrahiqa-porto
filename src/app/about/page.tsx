import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { languageColor, resolveImageUrl } from "@/lib/utils";
import { isPklProject, parsePklMeta } from "@/lib/pkl";
import { MarkdownContent } from "@/components/MarkdownContent";
import { ScrollReveal } from "@/components/ScrollReveal";
import type { Project } from "@/lib/types";

export const metadata: Metadata = {
  title: "About",
  description: "About Faqih Ardian Syah - Naidrahiqa",
};

const NEW_ABOUT_OVERRIDES: Record<string, string> = {
  who_am_i:
    "Hi, I'm Faqih Ardian Syah (just 'Faqih' is fine!). I'm a Network & Computer Engineering (TKJ) student from Jepara, Indonesia, with a deep fascination for low-level systems, networking, and cybersecurity. My daily routine revolves around building functional systems, breaking things to see how they tick, and documenting the journey.",
  current_focus:
    "Right now, I'm deep into custom kernel development for the Redmi 10 2022 (selene).",
  whats_next:
    "I'm always open to collaborating on challenging projects, exchanging insights with fellow developers, and building tools that genuinely solve problems.",
};

export default async function AboutPage() {
  const supabase = await createClient();

  const [
    { data: profile },
    { data: rawSections },
    { data: rawProjects },
    { data: achievements },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", 1).single(),
    supabase.from("about_sections").select("*").order("sort_order"),
    supabase.from("projects").select("*").eq("published", true),
    supabase.from("achievements").select("id"),
  ]);

  const projects = (rawProjects ?? []) as Project[];
  const repos = projects.filter(
    (p) => p.category === "personal" && p.repo_name
  );
  const schoolProjects = projects.filter((p) => p.category === "school");
  const journalEntries = projects.filter((p) => isPklProject(p));

  const stats = [
    { value: repos.length, label: "Repositories" },
    { value: schoolProjects.length, label: "School projects" },
    { value: achievements?.length ?? 0, label: "Certificates" },
    { value: journalEntries.length, label: "Journal notes" },
  ];

  const languageRepoCounts: Record<string, number> = {};
  for (const repo of repos) {
    const declared = Object.entries(repo.repo_languages ?? {})
      .filter(([, bytes]) => Number.isFinite(bytes) && bytes > 0)
      .map(([language]) => language);
    const languages =
      declared.length > 0
        ? declared
        : repo.language
          ? [repo.language]
          : [];
    for (const language of languages) {
      languageRepoCounts[language] = (languageRepoCounts[language] ?? 0) + 1;
    }
  }
  const stack = Object.entries(languageRepoCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const sections =
    rawSections && rawSections.length > 0
      ? rawSections.map((s) => {
          if (
            NEW_ABOUT_OVERRIDES[s.key] &&
            (s.content.includes("often just") ||
              s.content ===
                "- Developing custom kernel for Redmi 10 2022 (selene)" ||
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
        ];

  const [leadSection, ...restSections] = sections;

  const focusSection = sections.find((s) => s.key === "current_focus");
  const focusRaw = focusSection
    ? focusSection.content
        .replace(/^Right now,\s*I(?:'|’)?m\s+/i, "")
        .replace(/\.$/, "")
    : "Custom kernels, networks, and security tools";
  const focusSummary = focusRaw.charAt(0).toUpperCase() + focusRaw.slice(1);

  const latestJournal = [...journalEntries].sort(
    (a, b) => (b.sort_order ?? 0) - (a.sort_order ?? 0)
  )[0];
  const latestJournalMeta = latestJournal ? parsePklMeta(latestJournal) : null;

  return (
    <div className="flex flex-col gap-14 pt-12 sm:gap-16 sm:pt-16">
      <header>
        <h1 className="max-w-[18ch] font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.035em] text-foreground sm:text-6xl">
          Who is <span className="text-accent">Naidra</span>?
        </h1>

        {profile && (
          <div className="mt-8 flex flex-col items-start gap-5 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
            {profile.profile_image ? (
              <Image
                src={resolveImageUrl(profile.profile_image)}
                alt={profile.name}
                width={104}
                height={104}
                priority
                className="h-24 w-24 shrink-0 rounded-xl border border-border object-cover sm:h-26 sm:w-26"
              />
            ) : (
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-2 font-display text-3xl font-extrabold text-foreground">
                {profile.nickname?.charAt(0) ?? "N"}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {profile.name}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {profile.tagline}
              </p>
              <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-muted">
                <MapPin size={12} />
                Jepara, Indonesia
              </p>
            </div>
          </div>
        )}

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-border py-6 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dd className="tnum font-display text-3xl font-extrabold tracking-tight text-foreground">
                {stat.value}
              </dd>
              <dt className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>
      </header>

      <section
        aria-label="Currently"
        className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
      >
        <div className="flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          <h2 className="font-display text-sm font-bold tracking-tight text-foreground">
            Currently
          </h2>
        </div>
        <dl className="mt-4 grid gap-5 sm:grid-cols-3">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              Focus
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-foreground">
              {focusSummary}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              Fieldwork
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed">
              <Link
                href="/projects/school/xii/pkl"
                className="font-medium text-foreground transition-colors hover:text-accent"
              >
                PKL journal
                {latestJournalMeta ? ` · ${latestJournalMeta.weekLabel}` : ""}
              </Link>
              <p className="mt-0.5 text-xs text-muted">
                PT Aqrapana Daya Mandiri
              </p>
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              Open source
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed">
              <Link
                href="/projects#repositories"
                className="font-medium text-foreground transition-colors hover:text-accent"
              >
                {repos.length} public repositories
              </Link>
              <p className="mt-0.5 text-xs text-muted">
                {stack.length > 0
                  ? `Mostly ${stack
                      .slice(0, 2)
                      .map(([name]) => name)
                      .join(" & ")}`
                  : "Synced from GitHub & GitLab"}
              </p>
            </dd>
          </div>
        </dl>
      </section>

      <div className="flex flex-col gap-10">
        {leadSection && (
          <div className="max-w-3xl">
            <MarkdownContent content={leadSection.content} />
          </div>
        )}
        {restSections.length > 0 && (
          <div className="grid gap-8 sm:grid-cols-2">
            {restSections.map((section, idx) => (
              <ScrollReveal key={section.id} delay={idx * 60}>
                <article className="border-t border-border pt-5">
                  <h2 className="text-sm font-semibold text-foreground">
                    {section.heading}
                  </h2>
                  <div className="mt-2">
                    <MarkdownContent content={section.content} />
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>

      {stack.length > 0 && (
        <ScrollReveal>
          <section className="grid gap-8 border-t border-border pt-10 lg:grid-cols-[220px_1fr] lg:gap-16">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-foreground">
              Language mix
            </h2>
            <p className="mt-2 max-w-[24ch] text-[13px] leading-relaxed text-muted">
              Counted from synced metadata across {repos.length} public
              repositories, not a self-reported list.
            </p>
          </div>
          <div className="flex flex-col">
            {stack.map(([name, count]) => (
              <div
                key={name}
                className="flex items-baseline justify-between gap-4 border-t border-border py-3 first:border-t-0 first:pt-0"
              >
                <span className="inline-flex items-center gap-2.5 text-sm font-medium text-foreground">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: languageColor(name) }}
                  />
                  {name}
                </span>
                <span className="font-mono text-[11px] text-muted">
                  {count} {count === 1 ? "repo" : "repos"}
                </span>
              </div>
            ))}
          </div>
          </section>
        </ScrollReveal>
      )}

      <ScrollReveal>
        <section className="flex flex-col">
          {[
          {
            href: "/projects",
            label: "Work & repositories",
            note: `${projects.length} entries`,
          },
          {
            href: "/projects/school/xii/pkl",
            label: "PKL field journal",
            note: `${journalEntries.length} notes`,
          },
          {
            href: "/achievements",
            label: "Certificates",
            note: `${achievements?.length ?? 0} listed`,
          },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-center justify-between gap-4 border-t border-border py-5 last:border-b"
          >
            <span className="font-display text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-accent">
              {item.label}
            </span>
            <span className="flex items-center gap-4">
              <span className="font-mono text-[11px] text-muted">
                {item.note}
              </span>
              <ArrowRight
                size={16}
                className="text-muted transition-all duration-200 group-hover:translate-x-1 group-hover:text-accent"
              />
            </span>
          </Link>
        ))}
        </section>
      </ScrollReveal>
    </div>
  );
}

export const revalidate = 3600;
