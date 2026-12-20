import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { languageColor } from "@/lib/utils";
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
  const maxStackCount = stack[0]?.[1] ?? 1;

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
  const focusStatement = focusSection
    ? (() => {
        const text = focusSection.content
          .replace(/^Right now,\s*I(?:'|’)?m\s+/i, "")
          .replace(/\.$/, "")
          .trim();
        return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
      })()
    : "Deep into custom kernel development for the Redmi 10 2022 (selene).";

  const latestJournal = [...journalEntries].sort(
    (a, b) => (b.sort_order ?? 0) - (a.sort_order ?? 0)
  )[0];
  const latestJournalMeta = latestJournal ? parsePklMeta(latestJournal) : null;

  const initial = profile?.nickname?.trim().charAt(0) || profile?.name?.trim().charAt(0) || "F";

  return (
    <div className="flex flex-col pb-8 pt-12 sm:pt-14">
      <header>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-6">
          <h1 className="font-display text-[40px] font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-[56px] sm:leading-[62px]">
            Who is <span className="text-accent">Naidra?</span>
          </h1>

          {profile && (
            <div className="flex items-center gap-5 rounded-[20px] border border-border bg-surface p-6 pb-7">
              <div className="flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-[18px] bg-accent font-display text-[40px] font-bold leading-none text-[#F4F4F5]">
                {initial}
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-[20px] font-bold leading-[24px] tracking-[-0.01em] text-foreground">
                  {profile.name}
                </h2>
                <p className="mt-1 text-[11.5px] leading-[17px] text-muted">
                  {profile.tagline}
                </p>
                <p className="mt-2 text-xs leading-4 text-muted">
                  Jepara, Indonesia
                </p>
              </div>
            </div>
          )}
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-border pb-2.5 pt-3.5 sm:grid-cols-4 sm:gap-y-0">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dd className="tnum font-display text-[32px] font-bold leading-[36px] tracking-[-0.02em] text-foreground">
                {stat.value}
              </dd>
              <dt className="mt-1.5 font-mono text-[9.5px] font-medium uppercase leading-[13px] tracking-[0.1em] text-muted">
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-12 flex flex-col gap-11 sm:mt-14 sm:gap-[52px]">
        {leadSection && (
          <div className="max-w-[840px]">
            <MarkdownContent content={leadSection.content} variant="about-lead" />
          </div>
        )}
        {restSections.length > 0 && (
          <div className="grid max-w-[912px] gap-x-12 gap-y-8 sm:grid-cols-2">
            {restSections.map((section, idx) => (
              <ScrollReveal key={section.id} delay={idx * 60}>
                <article className="border-t border-border pt-4">
                  <h2 className="font-display text-sm font-semibold leading-[17px] text-foreground">
                    {section.heading}
                  </h2>
                  <div className="mt-2">
                    <MarkdownContent
                      content={section.content}
                      variant="about-body"
                    />
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>

      <ScrollReveal className="mt-6">
        <section
          aria-label="Currently"
          className="grid overflow-hidden rounded-3xl bg-foreground text-background lg:grid-cols-[520px_minmax(0,1fr)]"
        >
          <div className="px-9 pb-9 pt-7">
            <span aria-hidden className="block h-1.5 w-11 rounded-[3px] bg-accent" />
            <p className="mt-3 font-mono text-[9.5px] font-medium uppercase leading-[13px] tracking-[0.12em] text-[#A1A1AA]">
              Currently
            </p>
            <p className="mt-3 max-w-[340px] font-display text-[23px] font-semibold leading-[30px] tracking-[-0.012em] text-[#F4F4F5]">
              {focusStatement}
            </p>
          </div>

          <div className="border-t border-[#2A2A2E] px-8 pb-3 pt-8 lg:border-l lg:border-t-0">
            <div>
              <p className="font-mono text-[9.5px] font-medium uppercase leading-[13px] tracking-[0.1em] text-[#A1A1AA]">
                Fieldwork
              </p>
              <Link
                href="/projects/school/xii/pkl"
                className="mt-2.5 block w-fit font-display text-base font-semibold leading-[19px] tracking-[-0.008em] text-[#F4F4F5] transition-colors hover:text-accent"
              >
                PKL journal
                {latestJournalMeta ? ` · ${latestJournalMeta.weekLabel}` : ""}
              </Link>
              <p className="mt-1 text-xs leading-[15px] text-[#A1A1AA]">
                PT Aqrapana Daya Mandiri
              </p>
            </div>

            <div className="mt-3.5 border-t border-[#2A2A2E] pt-3.5">
              <p className="font-mono text-[9.5px] font-medium uppercase leading-[13px] tracking-[0.1em] text-[#A1A1AA]">
                Open source
              </p>
              <Link
                href="/projects#repositories"
                className="mt-2.5 block w-fit font-display text-base font-semibold leading-[19px] tracking-[-0.008em] text-[#F4F4F5] transition-colors hover:text-accent"
              >
                {repos.length} public repositories
              </Link>
              <p className="mt-1 text-xs leading-[15px] text-[#A1A1AA]">
                {stack.length > 0
                  ? `Mostly ${stack
                      .slice(0, 2)
                      .map(([name]) => name)
                      .join(" & ")}`
                  : "Synced from GitHub & GitLab"}
              </p>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {stack.length > 0 && (
        <ScrollReveal>
          <section className="grid gap-8 lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-0">
            <div className="lg:pr-10">
              <h2 className="font-display text-[24px] font-bold leading-[29px] tracking-[-0.02em] text-foreground">
                Language mix
              </h2>
              <p className="mt-2.5 max-w-[230px] text-[13px] leading-[20px] text-muted">
                Counted from synced metadata across {repos.length} public
                repositories, not a self-reported list.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-x-3.5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {stack.map(([name, count]) => (
                <div
                  key={name}
                  className="border-t border-border pt-6"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="inline-flex min-w-0 items-center gap-2 text-[13px] font-medium leading-4 text-foreground">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: languageColor(name) }}
                      />
                      <span className="truncate">{name}</span>
                    </span>
                    <span className="flex shrink-0 items-baseline gap-1.5">
                      <span className="tnum font-display text-[24px] font-bold leading-[29px] tracking-[-0.015em] text-foreground">
                        {count}
                      </span>
                      <span className="font-mono text-[9.5px] leading-[13px] text-muted">
                        repos
                      </span>
                    </span>
                  </div>
                  <div className="mt-2.5 h-1 overflow-hidden rounded-[2px] bg-surface-2">
                    <div
                      className="h-full rounded-[2px]"
                      style={{
                        width: `${Math.max(6, Math.round((count / maxStackCount) * 100))}%`,
                        backgroundColor: languageColor(name),
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>
      )}

      <ScrollReveal>
        <section className="flex flex-col">
          <p className="mb-5 font-mono text-[9.5px] font-medium uppercase leading-[13px] tracking-[0.12em] text-muted">
            Explore
          </p>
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
              <span className="font-display text-[18px] font-bold leading-[22px] tracking-[-0.012em] text-foreground transition-colors group-hover:text-accent">
                {item.label}
              </span>
              <span className="flex items-center gap-6 sm:gap-14">
                <span className="font-mono text-[11px] leading-[15px] text-muted">
                  {item.note}
                </span>
                <span
                  aria-hidden
                  className="inline-block text-[18px] leading-[22px] text-foreground transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            </Link>
          ))}
        </section>
      </ScrollReveal>
    </div>
  );
}

export const revalidate = 3600;
