import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { AchievementFilter } from "@/components/AchievementFilter";

export const metadata: Metadata = {
  title: "Achievements",
  description:
    "Competitions, certifications, and seminars along the learning trajectory of Faqih Ardian Syah.",
};

export default async function AchievementsPage() {
  const supabase = await createClient();

  const { data: achievements } = await supabase
    .from("achievements")
    .select("*")
    .order("sort_order");

  const total = achievements?.length ?? 0;

  return (
    <div className="flex flex-col pt-12 sm:pt-14">
      <header>
        <h1 className="font-display text-[40px] font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-[56px] sm:leading-[62px]">
          Awards &amp; milestones
        </h1>
        <p className="mt-3.5 max-w-[520px] text-[15px] leading-6 text-muted">
          Competitions, technical certifications, and seminars collected along
          the way.
        </p>
        <p className="mt-3 font-mono text-[11px] leading-[15px] text-muted">
          {total} {total === 1 ? "entry" : "entries"}
        </p>
      </header>

      <div className="mt-10">
        {total > 0 ? (
          <AchievementFilter items={achievements ?? []} />
        ) : (
          <div className="flex flex-col items-start gap-2 rounded-2xl border border-dashed border-border bg-surface/50 p-8">
            <p className="font-display text-sm font-bold text-foreground">
              No achievements listed yet
            </p>
            <p className="max-w-md text-[13px] leading-relaxed text-muted">
              Competitions, trainings, and seminars will appear here once they
              are added from the admin panel.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
