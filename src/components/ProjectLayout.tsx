"use client";

import { useState } from "react";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import {
  cn,
  resolveImageUrl,
  getSourceHref,
  isTrustedImageHost,
} from "@/lib/utils";
import { MarkdownContent } from "@/components/MarkdownContent";
import { VideoEmbed } from "@/components/VideoEmbed";
import { ProjectGallery } from "@/components/ProjectGallery";
import { ImageLightbox } from "@/components/ImageLightbox";
import {
  isStructuredSchoolProject,
  SchoolProjectView,
} from "@/components/SchoolProjectView";
import { parseBuildContent } from "@/lib/project-content";
import type { Project, ProjectMedia } from "@/lib/types";

function MasonryGallery({ media }: { media: ProjectMedia[] }) {
  const images = media.filter((m) => m.media_type === "image");
  const videos = media.filter((m) => m.media_type !== "image");
  const [lightbox, setLightbox] = useState<{
    src: string;
    alt: string;
    href?: string;
  } | null>(null);

  if (images.length === 0 && videos.length === 0) return null;

  return (
    <div className="flex flex-col gap-8">
      {images.length > 0 && (
        <div className="columns-2 gap-4 md:columns-3">
          {images.map((img) => {
            const src = resolveImageUrl(img.url);
            const href = getSourceHref(img.url);
            return (
              <figure
                key={img.id}
                className="group mb-4 break-inside-avoid overflow-hidden rounded-xl border border-border bg-surface"
              >
                <button
                  type="button"
                  onClick={() => setLightbox({ src, alt: img.caption || "project photo", href })}
                  className="block w-full text-left"
                >
                  <div className="relative w-full">
                    <Image
                      src={src}
                      alt={img.caption || "project photo"}
                      width={800}
                      height={600}
                      className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                </button>
                <div className="flex items-center justify-between px-3 py-2">
                  {img.caption && (
                    <figcaption className="font-mono text-xs text-muted">
                      {img.caption}
                    </figcaption>
                  )}
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-accent transition-colors hover:underline"
                  >
                    <ExternalLink size={11} />
                    source
                  </a>
                </div>
              </figure>
            );
          })}
        </div>
      )}
      {videos.length > 0 && (
        <div className="flex flex-col gap-4">
          {videos.map((video) => (
            <VideoEmbed
              key={video.id}
              url={video.url}
              type={video.media_type as "youtube" | "drive" | "storage"}
              title={video.caption}
            />
          ))}
        </div>
      )}
      {lightbox && (
        <ImageLightbox
          src={lightbox.src}
          alt={lightbox.alt}
          href={lightbox.href}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}

export function ProjectLayout({
  project,
  media,
}: {
  project: Project;
  media: ProjectMedia[];
}) {
  const cover = resolveImageUrl(project.cover_image);
  const coverHref = getSourceHref(project.cover_image ?? "");
  const structuredData = isStructuredSchoolProject(project.content);
  const contentElement = structuredData ? (
    <SchoolProjectView data={structuredData} />
  ) : project.content ? (
    <MarkdownContent content={project.content} />
  ) : null;
  const video = project.video_url && project.video_type !== "none" ? (
    <VideoEmbed
      url={project.video_url}
      type={project.video_type}
      title={project.title}
    />
  ) : null;

  const [coverLightbox, setCoverLightbox] = useState(false);

  const unembeddedMedia = media.filter((m) => {
    if (!project.content) return true;
    if (structuredData) {
      const isUsedInPoints = structuredData.points.some((p) =>
        p.images?.some(
          (img) =>
            img.url === m.url ||
            (m.url && img.url && resolveImageUrl(img.url) === resolveImageUrl(m.url))
        )
      );
      if (isUsedInPoints) return false;
    }
    const directUrl = m.url;
    const resolvedUrl = resolveImageUrl(m.url);
    const driveMatch = m.url.match(/([a-zA-Z0-9_-]{25,})/);
    const driveId = driveMatch ? driveMatch[1] : null;

    if (directUrl && project.content.includes(directUrl)) return false;
    if (resolvedUrl && project.content.includes(resolvedUrl)) return false;
    if (driveId && project.content.includes(driveId)) return false;
    return true;
  });

  const coverBlock = cover ? (
    <>
      <div className="group overflow-hidden rounded-[18px] bg-surface-2 sm:rounded-3xl">
        <button
          type="button"
          onClick={() => setCoverLightbox(true)}
          className="block w-full text-left"
        >
          <div className="relative aspect-[768/430] w-full">
            <Image
              src={cover}
              alt={project.title}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              unoptimized={!isTrustedImageHost(cover)}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
          </div>
        </button>
      </div>
      {coverLightbox && (
        <ImageLightbox
          src={cover}
          alt={project.title}
          href={coverHref || undefined}
          onClose={() => setCoverLightbox(false)}
        />
      )}
    </>
  ) : null;

  const buildContent = !structuredData
    ? parseBuildContent(project.content)
    : null;

  if (buildContent) {
    return (
      <div className="flex flex-col">
        {coverBlock}
        {video}
        {buildContent.sections.map((section, index) => (
          <section
            key={`${section.heading}-${index}`}
            className={`flex flex-col ${
              index === 0
                ? "mt-[36px] sm:mt-10"
                : index === 1
                  ? "mt-[22px] sm:mt-[38px]"
                  : "mt-[38px] sm:mt-[36px]"
            }`}
          >
            <h2
              className={`${
                section.detail ? "hidden sm:block" : ""
              } font-display text-[18px] font-bold leading-[22px] tracking-[-0.01em] text-foreground sm:text-[22px] sm:leading-[27px]`}
            >
              {section.heading}
            </h2>
            {section.detail ? (
              <dl className="mt-0 grid max-w-[700px] grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-border bg-border sm:mt-[13px] sm:rounded-2xl">
                {section.detail.map((item, itemIndex) => (
                  <div
                    key={`${item.label}-${itemIndex}`}
                    className="min-w-0 bg-surface px-[15px] pb-[21px] pt-[15px] [&:nth-child(n+3)]:pb-[22px] sm:px-[23px] sm:pb-[31.5px] sm:pt-[15px] sm:[&:nth-child(n+3)]:pb-[31.5px]"
                  >
                    <dt className="font-mono text-[8.5px] font-medium uppercase leading-[12px] tracking-[0.1em] text-muted sm:text-[9.5px] sm:leading-[13px]">
                      {item.label}
                    </dt>
                    <dd className="mt-[6px] break-words text-xs font-semibold leading-[15px] text-foreground sm:mt-[9px] sm:text-sm sm:leading-[18px]">
                      {item.value}
                    </dd>
                  </div>
                ))}
                {section.detail.length % 2 === 1 && (
                  <div aria-hidden className="bg-surface" />
                )}
              </dl>
            ) : section.links ? (
              <div className="mt-4 grid max-w-[700px] grid-cols-1 gap-x-4 gap-y-2.5 sm:mt-[17px] sm:grid-cols-2">
                {section.links.map((link, linkIndex) => {
                  const highlighted = linkIndex === 1;
                  return (
                    <a
                      key={`${link.href}-${linkIndex}`}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "flex h-11 items-center justify-between gap-3 rounded-xl border px-[18px] text-[13px] font-semibold leading-[17px] transition-colors",
                        highlighted
                          ? "border-accent-fill bg-accent-fill text-accent hover:border-accent/30"
                          : "border-border bg-surface text-foreground hover:border-foreground/25"
                      )}
                    >
                      <span className="truncate">{link.label}</span>
                      <span
                        aria-hidden
                        className={cn(
                          "shrink-0 text-[15px] font-normal leading-none",
                          highlighted ? "text-accent" : "text-muted"
                        )}
                      >
                        ↗
                      </span>
                    </a>
                  );
                })}
              </div>
            ) : (
              <div className="mt-[10px] sm:mt-[13px]">
                <MarkdownContent content={section.body} variant="detail" />
              </div>
            )}
          </section>
        ))}
        <ProjectGallery media={unembeddedMedia} />
      </div>
    );
  }

  switch (project.layout) {
    case "text-first":
      return (
        <div className="flex flex-col gap-8">
          {contentElement}
          <ProjectGallery media={unembeddedMedia} />
          {video}
        </div>
      );
    case "gallery-first":
      return (
        <div className="flex flex-col gap-8">
          <ProjectGallery media={unembeddedMedia} />
          {contentElement}
          {video}
        </div>
      );
    case "cover-hero":
      return (
        <div className="flex flex-col gap-8">
          {coverBlock}
          <ProjectGallery media={unembeddedMedia} />
          {video}
          {contentElement}
        </div>
      );
    case "masonry":
      return (
        <div className="flex flex-col gap-8">
          {contentElement}
          <MasonryGallery media={unembeddedMedia} />
          {video}
        </div>
      );
    case "video-focus":
    default:
      return (
        <div className="flex flex-col gap-8">
          {video}
          {!video && coverBlock}
          <ProjectGallery media={unembeddedMedia} />
          {contentElement}
        </div>
      );
  }
}