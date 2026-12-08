import fs from "node:fs";
import path from "node:path";
import type { CollectionEntry } from "astro:content";
import { BLOG_PATH } from "@/content.config";

const folderHiddenCache = new Map<string, boolean>();

function hasHiddenFolderMarker(dirPath: string): boolean {
  const cached = folderHiddenCache.get(dirPath);
  if (cached !== undefined) return cached;

  const markerPath = path.join(dirPath, "_folder.md");
  let hidden = false;
  if (fs.existsSync(markerPath)) {
    try {
      const content = fs.readFileSync(markerPath, "utf8");
      const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (fmMatch && /^\s*hidden\s*:\s*true\s*$/m.test(fmMatch[1])) {
        hidden = true;
      }
    } catch {
      hidden = false;
    }
  }
  folderHiddenCache.set(dirPath, hidden);
  return hidden;
}

/**
 * Checks whether any ancestor folder between `filePath` and `src/content`
 * has a `_folder.md` declaring `hidden: true` (matching legacy gobog semantics).
 */
export function isHiddenByFolderPolicy(filePath: string | undefined): boolean {
  if (!filePath) return false;
  const contentRoot = path.resolve(BLOG_PATH, "..");
  let current = path.dirname(path.resolve(filePath));
  while (current.startsWith(contentRoot)) {
    if (hasHiddenFolderMarker(current)) return true;
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return false;
}

/**
 * Gobog visibility filter:
 * Excludes any article where draft === true, publish === false,
 * hidden === true, private === true, or an ancestor `_folder.md` has hidden: true.
 */
export function postFilter(post: CollectionEntry<"posts">): boolean {
  const { data, filePath } = post;
  if (
    data.draft === true ||
    data.publish === false ||
    data.hidden === true ||
    data.private === true
  ) {
    return false;
  }
  return !isHiddenByFolderPolicy(filePath);
}
