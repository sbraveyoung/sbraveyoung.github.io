import { getRelativeLocaleUrl } from "astro:i18n";
import { BLOG_PATH } from "@/content.config";
import { slugifyStr } from "./slugify";
import { normalizeLegacyUrl } from "./gobogMeta";
import config from "@/config";

function getPostPathSegments(filePath: string | undefined): string[] {
  return (
    filePath
      ?.replace(BLOG_PATH, "")
      .split("/")
      .filter(path => path !== "")
      .filter(path => !path.startsWith("_"))
      .slice(0, -1)
      .map(segment => slugifyStr(segment)) ?? []
  );
}

function getIdSlug(id: string): string {
  const postId = id.split("/");
  return postId.length > 0 ? String(postId[postId.length - 1]) : id;
}

function getPostSlugPath(id: string, filePath: string | undefined): string {
  const pathSegments = getPostPathSegments(filePath);
  const slug = getIdSlug(id);
  return pathSegments.length > 0
    ? [...pathSegments, slug].join("/")
    : String(slug);
}

/**
 * Returns the route slug param for `/post/[...slug]` or `/posts/[...slug]`.
 */
export function getPostSlug(
  id: string,
  filePath: string | undefined,
  customUrl?: string,
  prefix: "/post/" | "/posts/" = "/posts/"
): string {
  if (customUrl) {
    const normalized = normalizeLegacyUrl(customUrl);
    if (normalized.startsWith(prefix)) {
      return normalized.slice(prefix.length);
    }
    return normalized.replace(/^\/+/, "");
  }
  return getPostSlugPath(id, filePath);
}

/**
 * Returns a fully navigable URL for `<a href>` and RSS links.
 * When `customUrl` (gobog legacy `url`) is present, preserves the exact path
 * (e.g. `/post/f36e7355`, `/post/31477598/5cf17527`, `/post/offer/101`, `/posts/684ef0af/a1d0ab79`).
 */
export function getPostUrl(
  id: string,
  filePath: string | undefined,
  locale: string | undefined = config.site.lang,
  customUrl?: string
): string {
  if (customUrl) {
    const normalized = normalizeLegacyUrl(customUrl);
    const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
    return `${base}${normalized}/`;
  }
  return getRelativeLocaleUrl(locale, `posts/${getPostSlugPath(id, filePath)}`);
}
