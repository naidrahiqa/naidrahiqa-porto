import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { languageColor, resolveImageUrl } from "@/lib/utils";
import { isPklProject } from "@/lib/pkl";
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
    {
      value: schoolProjects.length - journalEntries.length,
      label: "School projects",
    },
    { value: achievements?.length ?? 0, label: "Certificates" },
    { value: journalEntries.length, label: "Journal notes" },
  ];

  const languageRepoCounts: Record<string, number> = {};
  for (const repo of repos) {
    const declared = Object.entries(repo.repo_languages ?? {})
      .filter(([, bytes]) => Number.isFinite(bytes) && bytes > 0)
      .map(([language]) => language);
    const languages = declared.length > 0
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
  const stackMax = stack[0]?.[1] ?? 1;

  const sections = rawSections && rawSections.length > 0
    ? rawSections.map((s) => {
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
      ];

  return (
    <div className="flex flex-col gap-14 pt-12 sm:gap-16 sm:pt-16">
      <header>
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
            About
          </span>
          <span className="h-px w-8 bg-border" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Identity
          </span>
        </div>
        <h1 className="mt-5 max-w-[18ch] font-display text-4xl font-extrabold uppercase leading-[0.9] tracking-[-0.035em] text-foreground sm:text-6xl">
          Who is <span className="text-foreground/30">Naidra</span>?
        </h1>

        {profile && (
          <div className="mt-8 flex flex-col items-start gap-5 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center">
            {profile.profile_image ? (
              <Image
                src={resolveImageUrl(profile.profile_image)}
                alt={profile.name}
                width={100}
                height={100}
                priority
                className="h-24 w-24 shrink-0 rounded-2xl border border-border object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-border bg-surface-2 font-display text-3xl font-extrabold text-foreground">
                {profile.nickname?.charAt(0) ?? "N"}
              </div>
            )}
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                Profile / {profile.nickname ?? "NAIDRA"}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground">
                {profile.name}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {profile.tagline}
              </p>
            </div>
          </div>
        )}

        <ul className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">
          {stats.map((stat) => (
            <li key={stat.label} className="bg-background px-4 py-4">
              <p className="font-display text-2xl font-extrabold tracking-tight text-foreground">
                {stat.value}
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                {stat.label}
              </p>
            </li>
          ))}
        </ul>
      </header>

      <div className="grid gap-10 lg:grid-cols-[200px_1fr] lg:gap-16">
        <div className="hidden lg:block">
          <p className="max-w-[16ch] font-display text-lg font-semibold leading-snug tracking-tight text-foreground/70">
            Building systems, breaking them, documenting the process.
          </p>
        </div>

        <div className="flex flex-col">
          {sections?.map((section, idx) => (
            <ScrollReveal key={section.id} delay={idx * 60}>
              <article className="border-t border-border py-7 first:border-t-0 first:pt-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  {section.heading}
                </p>
                <div className="mt-3">
                  <MarkdownContent content={section.content} />
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {stack.length > 0 && (
        <section className="grid gap-8 border-t border-border pt-10 lg:grid-cols-[200px_1fr] lg:gap-16">
          <div>
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              Language mix
            </h2>
            <p className="mt-3 max-w-[22ch] text-[13px] leading-relaxed text-muted">
              Counted from synced metadata across {repos.length} public
              repositories, not a self-reported list.
            </p>
          </div>
          <div className="flex flex-col gap-4">
            {stack.map(([name, count]) => (
              <div key={name}>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="inline-flex items-center gap-2 text-[13px] font-medium text-foreground">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: languageColor(name) }}
                    />
                    {name}
                  </span>
                  <span className="font-mono text-[10px] tracking-wider text-muted">
                    {count} {count === 1 ? "repo" : "repos"}
                  </span>
                </div>
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.round((count / stackMax) * 100)}%`,
                      backgroundColor: languageColor(name),
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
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
            className="group flex flex-col justify-between gap-6 rounded-2xl border border-border bg-surface p-5 transition-colors duration-200 hover:border-foreground/25"
          >
            <span className="font-display text-base font-bold tracking-tight text-foreground">
              {item.label}
            </span>
            <span className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              {item.note}
              <ArrowRight
                size={13}
                className="text-foreground transition-transform duration-200 group-hover:translate-x-1"
              />
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}

export const revalidate = 3600;
