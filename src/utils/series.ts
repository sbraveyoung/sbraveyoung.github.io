import type { CollectionEntry } from "astro:content";
import { getPostGroup, getSeriesPosts } from "./gobogMeta";
import { postFilter } from "./postFilter";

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

const SERIES_META: Record<string, { description: string; priority: number }> = {
  AI入门到精通系列: {
    description:
      "从数学、Python 与深度学习基础出发，循序渐进掌握大语言模型、RAG 与 AI Agent 工程实践。",
    priority: 1,
  },
  音视频系列: {
    description:
      "聚焦 H.264 编码、低延迟 HLS 直播协议、图像处理与实时互动背后的多媒体底层技术。",
    priority: 2,
  },
  剑指offer系列: {
    description:
      "按题号系统拆解 41 道经典算法面试题，涵盖链表、树、动态规划与位运算的思路与代码实现。",
    priority: 3,
  },
  数据结构系列: {
    description:
      "手写实现 Vector、List、Heap、AVL 树、红黑树、B 树与哈希表，夯实底层数据结构直觉。",
    priority: 4,
  },
  算法系列: {
    description:
      "梳理 KMP、动态规划、排序算法与 STL 核心原理，归纳常见算法建模方法。",
    priority: 5,
  },
  计算机网络系列: {
    description:
      "深入拆解 TCP、HTTP 协议、状态码与常见网络通信机制，建立端到端排障视角。",
    priority: 6,
  },
  操作系统系列: {
    description:
      "围绕进程、线程、死锁与虚拟存储器，整理操作系统核心并发与内存管理模型。",
    priority: 7,
  },
  Go语言系列: {
    description: "探索 Go 程序启动流程与运行时性能优化实践。",
    priority: 8,
  },
  数据库系列: {
    description: "剖析数据库索引结构、事务机制与隔离级别核心原理。",
    priority: 9,
  },
  "具体技术（AI时代大可不必去看了）": {
    description:
      "早期写下的工具与算法入门笔记；大模型时代已无需专程查阅，仅作个人历史留档。",
    priority: 90,
  },
};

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
