import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CLASS_LEVELS } from "@/lib/utils";
import { ClassCard } from "@/components/cards";
import { SchoolProjectsExplorer } from "@/components/SchoolProjectsExplorer";
import type { Project } from "@/lib/types";

export const metadata: Metadata = {
  title: "School Projects - Naidrahiqa",
  description:
    "Koleksi portofolio tugas sekolah, praktikum kejuruan TKJ, dan laporan observasi Faqih Ardian Syah di SMK Negeri 3 Jepara.",
};

export default async function SchoolProjectsHubPage() {
  const supabase = await createClient();

  const { data: rawProjects } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .eq("category", "school")
    .order("sort_order", { ascending: true });

  const projects = (rawProjects ?? []) as Project[];

  const classSummaries = CLASS_LEVELS.map((cls) => {
    const items = projects.filter((p) => p.class_level === cls);
    const subjectSet = new Set(items.map((p) => p.subject).filter(Boolean));
    return {
      cls,
      items,
      itemCount: items.length,
      subjects: [...subjectSet].sort(),
    };
  });

  const totalSubjects = new Set(
    projects.map((p) => p.subject).filter(Boolean)
  ).size;

  return (
    <div className="flex flex-col pb-8 pt-12 sm:pt-14">
      <Link
        href="/projects"
        className="inline-flex w-fit items-center text-sm leading-[18px] text-muted transition-colors hover:text-foreground"
      >
        ← Projects
      </Link>

      <header className="mt-7">
        <h1 className="font-display text-[40px] font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-[56px] sm:leading-[62px]">
          Tugas &amp; praktikum sekolah
        </h1>
        <p className="mt-3.5 max-w-[610px] text-[15px] leading-6 text-muted">
          Dokumentasi praktikum kejuruan Teknik Komputer dan Jaringan (TKJ),
          modul administrasi sistem, keamanan jaringan, tugas kelompok, serta
          jobsheet pembelajaran di SMK Negeri 3 Jepara.
        </p>
        <p className="mt-3 font-mono text-[11px] leading-[15px] text-muted">
          {projects.length} showcase · {totalSubjects} mata pelajaran ·{" "}
          {classSummaries.filter((c) => c.itemCount > 0).length} tingkat kelas
        </p>
      </header>

      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-2.5">
          <h2 className="font-display text-[28px] font-bold leading-[32px] tracking-[-0.025em] text-foreground">
            Direktori per kelas
          </h2>
        </div>
        <p className="mt-5 max-w-[650px] text-sm leading-[22px] text-muted">
          Pilih tingkat kelas untuk melihat mata pelajaran dan showcase yang
          tersedia.
        </p>
        <div className="mt-5 flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {classSummaries.map((c) => (
            <ClassCard
              key={c.cls}
              cls={c.cls}
              itemCount={c.itemCount}
              subjects={c.subjects}
            />
          ))}
        </div>
      </section>

      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-2.5">
          <h2 className="font-display text-[28px] font-bold leading-[32px] tracking-[-0.025em] text-foreground">
            Semua showcase tugas
          </h2>
          <span className="font-mono text-[11px] leading-[15px] text-muted">
            {projects.length} projects
          </span>
        </div>
        <p className="mt-5 max-w-[650px] text-sm leading-[22px] text-muted">
          Filter berdasarkan kelas, mata pelajaran, atau cari langsung.
        </p>

        <div className="mt-7">
          <SchoolProjectsExplorer projects={projects} />
        </div>
      </section>
    </div>
  );
}
