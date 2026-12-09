/**
 * Selects homepage recent posts while preventing any single multi-part series
 * from crowding out other recent topics on the landing page.
 *
 * @template T
 * @param {T[]} sortedPosts - Already sorted descending by pin/date
 * @param {(post: T) => string} getGroup - Returns series/group name or ""
 * @param {number} limit - Max posts to display on homepage
 * @param {number} maxPerSeries - Max consecutive/total slots per named series
 * @returns {T[]}
 */
export function selectHomepagePosts(
  sortedPosts,
  getGroup,
  limit = 8,
  maxPerSeries = 2
) {
  const picked = [];
  const overflow = [];
  const counts = new Map();

  for (const post of sortedPosts) {
    if (picked.length >= limit) break;
    const group = (getGroup(post) || "").trim();
    if (!group) {
      picked.push(post);
      continue;
    }
    const seen = counts.get(group) ?? 0;
    if (seen < maxPerSeries) {
      counts.set(group, seen + 1);
      picked.push(post);
    } else {
      overflow.push(post);
    }
  }

  // Backfill if total diverse posts < limit
  for (const post of overflow) {
    if (picked.length >= limit) break;
    picked.push(post);
  }

  return picked;
}
