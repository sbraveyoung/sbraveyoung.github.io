import type { ProjectItem } from "@/types/config";

export interface LocalSiteMeta {
  url?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  author?: string;
  profile?: string;
  lang?: string;
  timezone?: string;
  logoText?: string;
  sinceYear?: number;
  ogImage?: string;
}

export interface LocalPostsMeta {
  perPage?: number;
  perIndex?: number;
}

export interface LocalFeaturesMeta {
  lightAndDarkMode?: boolean;
  dynamicOgImage?: boolean;
  showArchives?: boolean;
  showBackButton?: boolean;
  search?: "pagefind" | false;
  toc?: boolean;
}

export interface LocalSocialItem {
  name: string;
  url: string;
  linkTitle?: string;
}

export interface LocalSeriesItem {
  name: string;
  priority: number;
  description: string;
}

export interface LocalSiteData {
  site: LocalSiteMeta;
  posts: LocalPostsMeta;
  features: LocalFeaturesMeta;
  socials: LocalSocialItem[];
  shareLinks: LocalSocialItem[];
  projects: ProjectItem[];
  series: LocalSeriesItem[];
}

export function parseSimpleFrontmatter(raw: string): Record<string, unknown>;
export function loadLocalSiteData(projectRoot?: string): LocalSiteData;
export function getPublishedSeriesNames(projectRoot?: string): string[];
export function loadLocalPostRedirects(
  projectRoot?: string
): Record<string, string>;
export function buildCloudflareRedirectsFile(
  redirectsMap: Record<string, string>
): string;
