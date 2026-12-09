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
  socials: LocalSocialItem[];
  projects: ProjectItem[];
  series: LocalSeriesItem[];
}

export function parseSimpleFrontmatter(raw: string): Record<string, unknown>;
export function loadLocalSiteData(projectRoot?: string): LocalSiteData;
export function loadLocalPostRedirects(
  projectRoot?: string
): Record<string, string>;
export function buildCloudflareRedirectsFile(
  redirectsMap: Record<string, string>
): string;
