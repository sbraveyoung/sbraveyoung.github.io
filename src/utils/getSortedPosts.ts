import type { CollectionEntry } from "astro:content";
import { postFilter } from "./postFilter";

/**
 * Returns visible posts sorted by:
 * 1. `pin: true` first
 * 2. `create_time` descending (newest first)
 * 3. `order` ascending (tie-breaker for series posts sharing the same timestamp)
 */
export function getSortedPosts(posts: CollectionEntry<"posts">[]) {
  return posts.filter(postFilter).sort((a, b) => {
    const pinDiff = Number(Boolean(b.data.pin)) - Number(Boolean(a.data.pin));
    if (pinDiff !== 0) return pinDiff;

    const timeDiff =
      Math.floor(b.data.create_time.getTime() / 1000) -
      Math.floor(a.data.create_time.getTime() / 1000);
    if (timeDiff !== 0) return timeDiff;

    const aOrder = a.data.order;
    const bOrder = b.data.order;
    if (typeof aOrder === "number" && typeof bOrder === "number") {
      return aOrder - bOrder;
    }
    return 0;
  });
}
