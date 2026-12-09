import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://sbrave.cn/",
    title: "sbraveyoung · 字里行间",
    subtitle: "阅读 · 思考 · 实践",
    description: "一个程序员的笔记本：技术拆解、踩坑总结、生活随笔。",
    author: "sbraveyoung",
    profile: "https://sbrave.cn",
    ogImage: "default-og.jpg",
    lang: "zh-CN",
    timezone: "Asia/Shanghai",
    dir: "ltr",
    projects: [
      {
        name: "轻舟 · Qingzhou",
        url: "https://qingzhou-app.github.io/qingzhou/",
        postUrl: "/post/qingzhou/",
        description:
          "原生 iOS / macOS VPN 客户端，基于 SwiftUI 与 xray-core，开源自托管。",
        tag: "iOS · macOS",
      },
      {
        name: "OpenStage",
        url: "https://sbrave.cn/openstage/",
        postUrl: "/post/openstage/",
        description:
          "原生 macOS 多显示器工作台与 TabStack 平铺窗口管理，Swift 6 零依赖。",
        tag: "macOS",
      },
    ],
  },
  posts: {
    perPage: 10,
    perIndex: 8,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: false,
    showArchives: true,
    showBackButton: true,
    editPost: {
      enabled: false,
    },
    search: "pagefind",
    toc: true,
  },
  socials: [
    {
      name: "github",
      url: "https://github.com/sbraveyoung",
      linkTitle: "GitHub (@sbraveyoung)",
    },
    {
      name: "mail",
      url: "mailto:sbraveyoung@gmail.com",
      linkTitle: "发送邮件给 sbraveyoung",
    },
  ],
  shareLinks: [
    { name: "x", url: "https://x.com/intent/post?url=" },
    { name: "telegram", url: "https://t.me/share/url?url=" },
    { name: "mail", url: "mailto:?subject=分享文章&body=" },
  ],
});
