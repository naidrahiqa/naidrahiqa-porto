import { BrandIcon } from "@/components/BrandIcon";

export function SocialIcon({
  platform,
  size = 16,
}: {
  platform: string;
  size?: number;
}) {
  const key = platform.toLowerCase();
  if (key === "email" || key === "mail") {
    return (
      <span aria-hidden className="font-display text-sm font-semibold leading-none">
        ✉
      </span>
    );
  }
  if (key === "linkedin") {
    return (
      <span aria-hidden className="font-display text-xs font-semibold leading-none">
        in
      </span>
    );
  }
  if (key === "telegram") {
    return (
      <span aria-hidden className="font-display text-sm font-semibold leading-none">
        tg
      </span>
    );
  }
  return <BrandIcon platform={platform} size={size} />;
}

export function SocialLink({
  platform,
  handle,
  url,
}: {
  platform: string;
  handle: string;
  url: string;
}) {
  const href = platform === "email"
    ? (url.startsWith("mailto:") ? url : `mailto:${handle || url}`)
    : url;

  return (
    <a
      href={href}
      target={platform === "email" ? undefined : "_blank"}
      rel={platform === "email" ? undefined : "noopener noreferrer"}
      className="card-lift group flex h-[60px] items-center gap-4 rounded-2xl border border-border bg-surface px-[18px] hover:border-foreground/25"
    >
      <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] bg-accent-fill text-accent">
        <SocialIcon platform={platform} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-mono text-[9.5px] font-medium uppercase leading-[13px] tracking-[0.08em] text-muted">
          {platform}
        </span>
        <span className="mt-[3px] block truncate text-[13px] font-semibold leading-4 text-foreground">
          {handle || url}
        </span>
      </span>
    </a>
  );
}
