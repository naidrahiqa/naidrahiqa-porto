import { LanguageBar } from "@/components/LanguageBar";
import { formatRelativeTime } from "@/lib/utils";
import type { GitHubProfile, Project } from "@/lib/types";

export function GitHubOverview({
  projects,
  profile,
}: {
  projects: Project[];
  profile: GitHubProfile | null;
}) {
  const repoProjects = projects.filter((project) => project.repo_name);
  if (repoProjects.length === 0) return null;

  const totalStars = repoProjects.reduce(
    (sum, project) => sum + (project.repo_stars ?? 0),
    0
  );
  const totalForks = repoProjects.reduce(
    (sum, project) => sum + (project.repo_forks ?? 0),
    0
  );

  const hasBreakdown = repoProjects.some(
    (project) => Object.keys(project.repo_languages ?? {}).length > 0
  );

  const totals: Record<string, number> = {};
  if (hasBreakdown) {
    for (const project of repoProjects) {
      for (const [language, bytes] of Object.entries(
        project.repo_languages ?? {}
      )) {
        if (Number.isFinite(bytes) && bytes > 0) {
          totals[language] = (totals[language] ?? 0) + bytes;
        }
      }
    }
  } else {
    for (const project of repoProjects) {
      if (project.language) {
        totals[project.language] = (totals[project.language] ?? 0) + 1;
      }
    }
  }

  const languageCount = Object.keys(totals).length;
  const lastSynced =
    repoProjects.reduce<string | null>((latest, project) => {
      const value = project.repo_synced_at ?? null;
      return value && (!latest || value > latest) ? value : latest;
    }, null) ?? profile?.synced_at ?? null;

  const parsedYear = profile?.member_since
    ? new Date(profile.member_since).getFullYear()
    : null;
  const memberSince =
    parsedYear !== null && Number.isFinite(parsedYear) ? parsedYear : null;

  const stats = [
    {
      label: "Repositories",
      value: Math.max(profile?.public_repos ?? 0, repoProjects.length),
    },
    { label: "Stars", value: totalStars },
    { label: "Forks", value: totalForks },
    { label: "Languages", value: languageCount },
  ];

  const numberFormat = new Intl.NumberFormat("en-US");

  return (
    <div className="mt-7 flex flex-col gap-[18px]">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-border pb-[14px] pt-[15px] sm:grid-cols-4 sm:gap-x-0 sm:gap-y-0">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dd className="tnum font-display text-[32px] font-bold leading-9 tracking-[-0.015em] text-foreground">
              {numberFormat.format(stat.value)}
            </dd>
            <dt className="mt-1 font-mono text-[9.5px] font-medium uppercase leading-[13px] tracking-[0.1em] text-muted">
              {stat.label}
            </dt>
          </div>
        ))}
      </dl>

      {languageCount > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium leading-4 text-foreground">
              Language mix
            </span>
            <span className="font-mono text-[10px] leading-[14px] text-muted">
              {lastSynced
                ? `Synced ${formatRelativeTime(lastSynced)}`
                : "Awaiting first sync"}
              {memberSince ? ` · GitHub since ${memberSince}` : ""}
            </span>
          </div>
          <LanguageBar languages={totals} max={6} showLegend />
        </div>
      )}
    </div>
  );
}
