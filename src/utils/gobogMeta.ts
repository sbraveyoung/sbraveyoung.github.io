import type { CollectionEntry } from "astro:content";
import { BLOG_PATH } from "@/content.config";
import { postFilter } from "./postFilter";

export type AiValue = boolean | string | undefined | null;

/**
 * Maps gobog's `ai` front-matter field to its display badge label:
 * - "assisted" | true -> "AI 辅助"
 * - "generated" -> "AI 生成"
 * - custom non-empty string -> verbatim string
 * - false | "" | null | undefined -> null (hidden)
 */
export function getAiBadgeLabel(ai: AiValue): string | null {
  if (ai === true) return "AI 辅助";
  if (typeof ai === "string") {
    const trimmed = ai.trim();
    if (!trimmed) return null;
    const lower = trimmed.toLowerCase();
    if (lower === "assisted" || lower === "true") return "AI 辅助";
    if (lower === "generated") return "AI 生成";
    if (lower === "false") return null;
    return trimmed;
  }
  return null;
}

export function getAiBadgeKind(
  ai: AiValue
): "assisted" | "generated" | "custom" | null {
  if (ai === true) return "assisted";
  if (typeof ai === "string") {
    const trimmed = ai.trim();
    if (!trimmed) return null;
    const lower = trimmed.toLowerCase();
    if (lower === "assisted" || lower === "true") return "assisted";
    if (lower === "generated") return "generated";
    if (lower === "false") return null;
    return "custom";
  }
  return null;
}

/**
 * Normalizes a legacy gobog URL path (e.g. "/post/f36e7355").
 */
export function normalizeLegacyUrl(url: string): string {
  const cleaned = url.trim().replace(/\/+$/, "");
  if (!cleaned) return "/";
  return cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
}

/**
 * Resolves a post's series/group name:
 * 1. Explicit front-matter `group` if non-empty
 * 2. First subfolder under `src/content/post/<group>/...` (matching Obsidian vault layout)
 */
export function getPostGroup(
  post: Pick<CollectionEntry<"posts">, "filePath"> & {
    data: { group?: string | null };
  }
): string {
  const explicit = post.data.group?.trim();
  if (explicit) return explicit;
  if (!post.filePath) return "";

  const normalized = post.filePath.replace(/\\/g, "/");
  const marker = `${BLOG_PATH}/`;
  const idx = normalized.indexOf(marker);
  const rel = idx >= 0 ? normalized.slice(idx + marker.length) : normalized;
  const parts = rel.split("/").filter(Boolean);
  if (parts.length >= 2) {
    return parts[0];
  }
  return "";
}

function extractLeadingNumber(post: CollectionEntry<"posts">): number | null {
  const base = post.filePath?.split("/").pop() ?? post.id ?? "";
  const m = base.match(/^(\d+)(?:[-_.\s]|$)/);
  if (m) return Number(m[1]);
  const titleMatch = post.data.title.match(/(?:^|\s)(\d{2})\s*[·.:：-]/);
  return titleMatch ? Number(titleMatch[1]) : null;
}

/**
 * Returns visible posts belonging to the same series (`group`),
 * sorted by numeric `order` ascending (when present), then leading chapter number,
 * then `create_time` ascending.
 */
export function getSeriesPosts(
  posts: CollectionEntry<"posts">[],
  group: string | undefined
): CollectionEntry<"posts">[] {
  const target = group?.trim();
  if (!target) return [];
  return posts
    .filter(post => postFilter(post) && getPostGroup(post) === target)
    .sort((a, b) => {
      const aHasOrder = typeof a.data.order === "number";
      const bHasOrder = typeof b.data.order === "number";
      if (aHasOrder && bHasOrder && a.data.order !== b.data.order) {
        return a.data.order! - b.data.order!;
      }
      if (aHasOrder !== bHasOrder) return aHasOrder ? -1 : 1;

      const aNum = extractLeadingNumber(a);
      const bNum = extractLeadingNumber(b);
      if (aNum !== null && bNum !== null && aNum !== bNum) {
        return aNum - bNum;
      }

      return a.data.create_time.getTime() - b.data.create_time.getTime();
    });
}
