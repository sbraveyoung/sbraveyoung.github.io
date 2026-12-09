---
title: 站点全局与首页配置
publish: true
site:
  url: "https://sbrave.cn/"
  title: "sbraveyoung · 字里行间"
  subtitle: "阅读 · 思考 · 实践"
  description: "一个程序员的笔记本：技术拆解、踩坑总结、生活随笔。"
  author: "sbraveyoung"
  profile: "https://sbrave.cn"
  lang: "zh-CN"
  timezone: "Asia/Shanghai"
  logoText: "字"
  sinceYear: 2016
  ogImage: "default-og.jpg"
posts:
  perIndex: 8
  perPage: 10
features:
  lightAndDarkMode: true
  dynamicOgImage: false
  showArchives: true
  showBackButton: true
  search: "pagefind"
  toc: true
socials:
  - name: "github"
    url: "https://github.com/sbraveyoung"
    linkTitle: "GitHub (@sbraveyoung)"
  - name: "mail"
    url: "mailto:sbraveyoung@gmail.com"
    linkTitle: "发送邮件给 sbraveyoung"
shareLinks:
  - name: "x"
    url: "https://x.com/intent/post?url="
  - name: "telegram"
    url: "https://t.me/share/url?url="
  - name: "mail"
    url: "mailto:?subject=分享文章&body="
projects:
  - name: "轻舟 · Qingzhou"
    url: "https://qingzhou-app.github.io/qingzhou/"
    postUrl: "/post/qingzhou/"
    description: "原生 iOS / macOS VPN 客户端，基于 SwiftUI 与 xray-core，开源自托管。"
    tag: "iOS · macOS"
  - name: "OpenStage"
    url: "https://sbrave.cn/openstage/"
    postUrl: "/post/openstage/"
    description: "原生 macOS 多显示器工作台与 TabStack 平铺窗口管理，Swift 6 零依赖。"
    tag: "macOS"
series:
  - name: "音视频系列"
    priority: 1
    description: "聚焦 H.264 编码、低延迟 HLS 直播协议、图像处理与实时互动背后的多媒体底层技术。"
  - name: "具体技术（AI时代大可不必去看了）"
    priority: 90
    description: "早期写下的工具与算法入门笔记；大模型时代已无需专程查阅，仅作个人历史留档。"
---

本文件是博客全局配置的本地唯一真源（由 Enveloppe 单向同步至 `src/content/pages/site.md`，构建时仅读取配置，不生成公开网页）。

### 本地全部博客数据的五块落盘位置

公开仓库 `sbraveyoung.github.io` 仅负责页面渲染与部署脚本，博客的全部原始数据、配置与媒体资产均保存在本地 Obsidian 知识库 `blog/` 下：

1. **已发布文章与跳转别名**：`blog/post/`（含专题子目录 `音视频系列/`、`具体技术（AI时代大可不必去看了）/`，以及单篇文章前置属性中的 `aliases` 历史跳转映射）。
2. **个人简介与时间线**：`blog/pages/about.md`（正文与 `timeline` 倒序经历）。
3. **站点全局与展示配置**：本文件 `blog/pages/site.md`（`site`、`posts`、`features`、`socials`、`shareLinks`、`projects` 与当前已发布 `series` 说明及排序权重，构建校验脚本强制检查 `series` 与 `blog/post/` 子目录一一对应）。
4. **未公开草稿与下线归档**：`blog/drafts/` 与 `blog/offline/`（全部 `publish: false`，Enveloppe 正则拦截不上传）。
5. **全部原始媒体与运维文档**：`blog/resource/image/`（全部 146 张原图、封面图与架构图）、`blog/resource/doc/`（PDF 附件）、`blog/resource/site/`（`favicon.svg` 与 `default-og.jpg`）、`blog/resource/docs/`（双活 DNS 与 Enveloppe 配置备份）。
