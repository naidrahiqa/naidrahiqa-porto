export interface BuildDetailItem {
  label: string;
  value: string;
}

export interface BuildLinkItem {
  label: string;
  href: string;
}

export interface BuildSection {
  heading: string;
  body: string;
  detail?: BuildDetailItem[];
  links?: BuildLinkItem[];
}

export interface ParsedBuildContent {
  sections: BuildSection[];
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

function parseDetailItems(body: string): BuildDetailItem[] {
  const items: BuildDetailItem[] = [];
  for (const line of body.split("\n")) {
    const match = line.match(
      /^\s*[-*]\s+(?:\*\*)?([^:*]+?)(?:\*\*)?\s*:\s*(.+?)\s*$/
    );
    if (!match) continue;
    const label = stripInlineMarkdown(match[1]);
    const value = stripInlineMarkdown(match[2]);
    if (label && value) items.push({ label, value });
  }
  return items;
}

function parseLinkItems(body: string): BuildLinkItem[] {
  const items: BuildLinkItem[] = [];
  for (const line of body.split("\n")) {
    const match = line.match(/^\s*[-*]\s+\[([^\]]+)\]\(([^)\s]+)\)/);
    if (match) {
      items.push({ label: match[1].trim(), href: match[2].trim() });
      continue;
    }
    const bare = line.match(/^\s*[-*]\s+(https?:\/\/\S+)/);
    if (bare) items.push({ label: bare[1], href: bare[1] });
  }
  return items;
}

export function parseBuildContent(
  content: string | null | undefined
): ParsedBuildContent | null {
  if (!content || !/^##\s+/m.test(content)) return null;

  const parts = content.split(/^##\s+/m);
  const sections: BuildSection[] = [];

  for (const part of parts.slice(1)) {
    const [firstLine, ...rest] = part.split("\n");
    const heading = firstLine.trim();
    const body = rest.join("\n").trim();
    if (!heading) continue;
    const normalized = heading.toLowerCase();

    if (
      normalized === "detail" ||
      normalized === "details" ||
      normalized === "spesifikasi"
    ) {
      const detail = parseDetailItems(body);
      if (detail.length > 0) {
        sections.push({ heading, body, detail });
        continue;
      }
    }

    if (
      normalized === "link" ||
      normalized === "links" ||
      normalized === "tautan"
    ) {
      const links = parseLinkItems(body);
      if (links.length > 0) {
        sections.push({ heading, body, links });
        continue;
      }
    }

    sections.push({ heading, body });
  }

  const hasDetail = sections.some(
    (section) => section.detail && section.detail.length > 0
  );
  const hasLinks = sections.some(
    (section) => section.links && section.links.length > 0
  );
  if (!hasDetail || !hasLinks) return null;

  return { sections };
}
