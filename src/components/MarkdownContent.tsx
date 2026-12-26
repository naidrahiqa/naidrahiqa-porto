"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { resolveImageUrl } from "@/lib/utils";
import { ImageLightbox } from "@/components/ImageLightbox";

type MarkdownVariant =
  | "default"
  | "home-lead"
  | "home-body"
  | "about-lead"
  | "about-body"
  | "detail";

const BASE_PROSE =
  "prose dark:prose-invert max-w-none prose-headings:font-display prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-strong:text-foreground prose-a:text-accent prose-a:no-underline hover:prose-a:underline prose-blockquote:border-accent prose-blockquote:text-muted prose-code:text-accent prose-pre:bg-surface prose-pre:border prose-pre:border-border prose-pre:rounded-xl";

const VARIANT_PROSE: Record<MarkdownVariant, string> = {
  default:
    "prose-h1:text-[26px] prose-h1:leading-[32px] prose-h2:text-[18px] prose-h2:leading-[22px] sm:prose-h2:text-[22px] sm:prose-h2:leading-[27px] prose-h2:tracking-[-0.01em] prose-h3:text-base prose-h3:leading-5 prose-p:text-[13px] prose-p:leading-[22px] sm:prose-p:text-[15px] sm:prose-p:leading-[26px] prose-p:text-muted prose-li:text-[13px] prose-li:leading-[22px] sm:prose-li:text-[15px] sm:prose-li:leading-[26px] prose-li:text-muted prose-ul:my-2 prose-ol:my-2",
  "home-lead":
    "prose-p:my-0 prose-p:text-[13px] prose-p:leading-[21px] prose-p:text-muted sm:prose-p:text-base sm:prose-p:leading-[28px] prose-li:text-[13px] prose-li:leading-[21px] prose-li:text-muted sm:prose-li:text-base sm:prose-li:leading-[28px]",
  "home-body":
    "prose-p:my-0 prose-p:text-[13px] prose-p:leading-[21px] prose-p:text-muted sm:prose-p:text-sm sm:prose-p:leading-[23px] prose-li:text-[13px] prose-li:leading-[21px] prose-li:text-muted sm:prose-li:text-sm sm:prose-li:leading-[23px]",
  "about-lead":
    "prose-p:my-0 prose-p:text-lg prose-p:leading-[30px] prose-p:tracking-[-0.012em] prose-p:text-muted sm:prose-p:text-xl sm:prose-p:leading-8 prose-li:text-lg prose-li:leading-8 prose-li:text-muted",
  "about-body":
    "prose-p:my-0 prose-p:text-[13px] prose-p:leading-[21px] prose-p:text-muted prose-li:text-[13px] prose-li:leading-[21px] prose-li:text-muted",
  "detail":
    "prose-p:my-0 prose-h2:mt-0 prose-h2:mb-3 prose-h2:text-[22px] prose-h2:leading-[27px] prose-h3:mt-5 prose-h3:text-base prose-p:text-[13px] prose-p:leading-[22px] sm:prose-p:text-[15px] sm:prose-p:leading-[26px] prose-p:text-muted prose-li:text-[13px] prose-li:leading-[22px] sm:prose-li:text-[15px] sm:prose-li:leading-[26px] prose-li:text-muted prose-ul:my-2 prose-ol:my-2",
};

export function MarkdownContent({
  content,
  variant = "default",
}: {
  content: string;
  variant?: MarkdownVariant;
}) {
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  return (
    <div className={`${BASE_PROSE} ${VARIANT_PROSE[variant]}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({
            node,
            children,
          }: {
            node?: {
              children?: Array<{ type?: string; value?: string; tagName?: string }>;
            };
            children?: React.ReactNode;
          }) => {
            const nonWhitespace =
              node?.children?.filter((child) => {
                if (child.type === "text" && child.value?.trim() === "") return false;
                return true;
              }) || [];
            const isImagesOnly =
              nonWhitespace.length > 0 &&
              nonWhitespace.every(
                (child) => child.type === "element" && child.tagName === "img"
              );

            if (isImagesOnly) {
              if (nonWhitespace.length >= 2) {
                return (
                  <div className="not-prose my-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {children}
                  </div>
                );
              }
              return <div className="not-prose my-6">{children}</div>;
            }

            return <p>{children}</p>;
          },
          img: (props: React.ComponentPropsWithoutRef<"img">) => {
            const { src, alt } = props;
            if (!src || typeof src !== "string") return null;
            const resolved = resolveImageUrl(src);
            return (
              <figure className="group not-prose my-2 overflow-hidden rounded-xl border border-border bg-surface">
                <button
                  type="button"
                  onClick={() => setLightbox({ src: resolved, alt: alt || "image" })}
                  className="block w-full text-left"
                >
                  <div className="flex justify-center bg-surface-2">
                    <img
                      src={resolved}
                      alt={alt || "image"}
                      loading="lazy"
                      className="mx-auto h-auto max-h-[720px] w-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                </button>
                {alt && (
                  <figcaption className="border-t border-border/50 px-3 py-2 font-mono text-xs text-muted truncate">
                    {alt}
                  </figcaption>
                )}
              </figure>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>

      {lightbox && (
        <ImageLightbox
          src={lightbox.src}
          alt={lightbox.alt}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
