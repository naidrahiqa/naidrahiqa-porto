import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
    <div className="flex flex-col gap-12 pt-12 sm:pt-16">
      <Link
        href="/projects"
        className="inline-flex w-fit items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft size={14} />
        Semua proyek
      </Link>

      <header className="max-w-2xl">
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.035em] text-foreground sm:text-5xl">
          Tugas &amp; praktikum{" "}
          <span className="text-accent">sekolah</span>
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
          Dokumentasi praktikum kejuruan Teknik Komputer dan Jaringan (TKJ),
          modul administrasi sistem, keamanan jaringan, tugas kelompok, serta
          jobsheet pembelajaran di SMK Negeri 3 Jepara.
        </p>
        <p className="mt-4 font-mono text-[11px] text-muted">
          {projects.length} showcase · {totalSubjects} mata pelajaran ·{" "}
          {classSummaries.filter((c) => c.itemCount > 0).length} tingkat kelas
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
          Direktori per kelas
        </h2>
        <div className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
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

      <section className="flex flex-col gap-6">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
            Semua showcase tugas
          </h2>
          <p className="mt-2 text-sm text-muted">
            Filter berdasarkan kelas, mata pelajaran, atau cari langsung.
          </p>
        </div>

        <SchoolProjectsExplorer projects={projects} />
      </section>
    </div>
  );
}
