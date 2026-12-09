import { defineAstroPaperConfig } from "./src/types/config";
import { loadLocalSiteData } from "./src/utils/localSiteSource";

const local = loadLocalSiteData();

export default defineAstroPaperConfig({
  site: {
    url: local.site.url ?? "https://sbrave.cn/",
    title: local.site.title ?? "sbraveyoung · 字里行间",
    subtitle: local.site.subtitle ?? "阅读 · 思考 · 实践",
    description:
      local.site.description ??
      "一个程序员的笔记本：技术拆解、踩坑总结、生活随笔。",
    author: local.site.author ?? "sbraveyoung",
    profile: local.site.profile ?? "https://sbrave.cn",
    ogImage: local.site.ogImage ?? "default-og.jpg",
    logoText: local.site.logoText ?? "字",
    sinceYear: local.site.sinceYear ?? 2016,
    lang: local.site.lang ?? "zh-CN",
    timezone: local.site.timezone ?? "Asia/Shanghai",
    dir: "ltr",
    projects: local.projects,
  },
  posts: {
    perPage: local.posts.perPage ?? 10,
    perIndex: local.posts.perIndex ?? 8,
  },
  features: {
    lightAndDarkMode: local.features.lightAndDarkMode ?? true,
    dynamicOgImage: local.features.dynamicOgImage ?? false,
    showArchives: local.features.showArchives ?? true,
    showBackButton: local.features.showBackButton ?? true,
    editPost: {
      enabled: false,
    },
    search: local.features.search ?? "pagefind",
    toc: local.features.toc ?? true,
  },
  socials: local.socials,
  shareLinks:
    local.shareLinks.length > 0
      ? local.shareLinks
      : [
          { name: "x", url: "https://x.com/intent/post?url=" },
          { name: "telegram", url: "https://t.me/share/url?url=" },
          { name: "mail", url: "mailto:?subject=分享文章&body=" },
        ],
});
