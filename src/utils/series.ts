import type { CollectionEntry } from "astro:content";
import { getPostGroup, getSeriesPosts } from "./gobogMeta";
import { postFilter } from "./postFilter";
import { loadLocalSiteData } from "./localSiteSource";

export interface SeriesSummary {
  name: string;
  description: string;
  posts: CollectionEntry<"posts">[];
  count: number;
  latestDate: Date;
  earliestYear: number;
  latestYear: number;
  priority: number;
}

const SERIES_META: Record<string, { description: string; priority: number }> =
  Object.fromEntries(
    loadLocalSiteData().series.map(item => [
      item.name,
      { description: item.description, priority: item.priority },
    ])
  );

/**
 * Aggregates all visible posts belonging to named series folders
 * into ordered editorial summaries.
 */
export function getAllSeries(
  allPosts: CollectionEntry<"posts">[]
): SeriesSummary[] {
  const visible = allPosts.filter(postFilter);
  const groupNames = new Set<string>();
  for (const post of visible) {
    const group = getPostGroup(post);
    if (group) groupNames.add(group);
  }

  const summaries: SeriesSummary[] = [];
  for (const name of groupNames) {
    const posts = getSeriesPosts(visible, name);
    if (posts.length === 0) continue;

    const times = posts.map(p => p.data.create_time.getTime());
    const latestMs = Math.max(...times);
    const earliestMs = Math.min(...times);
    const meta = SERIES_META[name];

    summaries.push({
      name,
      description: meta?.description ?? `收录《${name}》相关的 ${posts.length} 篇系统笔记。`,
      posts,
      count: posts.length,
      latestDate: new Date(latestMs),
      earliestYear: new Date(earliestMs).getFullYear(),
      latestYear: new Date(latestMs).getFullYear(),
      priority: meta?.priority ?? 99,
    });
  }

  return summaries.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    if (b.count !== a.count) return b.count - a.count;
    return b.latestDate.getTime() - a.latestDate.getTime();
  });
}

export function getSeriesUrl(seriesName: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
  return `${base}/series/${encodeURIComponent(seriesName)}/`;
}
