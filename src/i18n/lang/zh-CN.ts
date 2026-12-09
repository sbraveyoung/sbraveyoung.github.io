import type { UIStrings } from "../types";

export default {
  nav: {
    home: "首页",
    posts: "文章",
    series: "专题",
    tags: "标签",
    about: "关于",
    archives: "归档",
    search: "搜索",
  },
  post: {
    publishedAt: "发布于",
    updatedAt: "更新于",
    sharePostIntro: "分享这篇文章：",
    sharePostOn: "分享到 {{platform}}",
    sharePostViaEmail: "通过邮件分享",
    tagLabel: "标签",
    backToTop: "返回顶部",
    tableOfContents: "目录",
    goBack: "返回",
    editPage: "编辑此页",
    previousPost: "上一篇",
    nextPost: "下一篇",
  },
  pagination: {
    prev: "上一页",
    next: "下一页",
    page: "第",
  },
  home: {
    socialLinks: "找到我",
    featured: "置顶推荐",
    recentPosts: "最新文章",
    allPosts: "查看全部文章",
  },
  footer: {
    copyright: "Copyright",
    allRightsReserved: "sbraveyoung · 字里行间",
  },
  pages: {
    tagTitle: "标签",
    tagDesc: "带有此标签的所有文章",

    tagsTitle: "标签",
    tagsDesc: "文章中使用的全部标签。",

    postsTitle: "文章",
    postsDesc: "按时间与置顶整理的全部公开文章。",

    archivesTitle: "归档",
    archivesDesc: "按年月归档的全部文章。",

    searchTitle: "搜索",
    searchDesc: "检索任意文章标题与正文内容...",
  },
  a11y: {
    skipToContent: "跳至正文",
    skipTableOfContents: "跳过目录",
    openMenu: "打开菜单",
    closeMenu: "关闭菜单",
    toggleTheme: "切换深浅主题",
    searchPlaceholder: "搜索文章...",
    noResults: "未找到匹配的文章",
    goToPreviousPage: "上一页",
    goToNextPage: "下一页",
  },
  notFound: {
    title: "404 未找到页面",
    message: "你访问的页面不存在",
    goHome: "返回首页",
  },
} satisfies UIStrings;
