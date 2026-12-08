# sbraveyoung · 字里行间（https://sbrave.cn）

基于 **Astro + AstroPaper** 构建的个人博客仓库，采用 **Obsidian Enveloppe 发布 + GitHub Actions 单次构建双发（Cloudflare Pages 主 / GitHub Pages 备）+ Cloudflare Worker 毫秒级自动容灾** 架构。

> 历史 `gobog` 静态导出流水线快照已完整归档在分支 `archive/gobog` 与标签 `archive-gobog-v1`。

## 架构概览

```text
Obsidian (iCloud 笔记库)
   │  Enveloppe 插件（仅推送 publish: true 公开文章与引用图片）
   ▼
sbraveyoung/sbraveyoung.github.io (master)
   │  GitHub Actions (.github/workflows/deploy.yml)
   ├──► Cloudflare Pages (主站: sbraveyoung-blog.pages.dev)
   └──► GitHub Pages     (备站: sbraveyoung.github.io + /openstage + /uptime)
           ▲
           │  Cloudflare Worker (cloudflare/failover-worker)
           │  主站 5xx / 超时自动回源备站；/openstage/* 与 /uptime/* 透传至 GitHub Pages
           ▼
     https://sbrave.cn
```

## 目录说明

- `src/content/post/` — 公开文章（与 Obsidian 笔记库 `blog/post/` 保持 1:1 路径映射，子目录自动作为系列名）
- `src/content/pages/` — 独立页面（如 `about.md` → `/about/`）
- `public/image/` — 公开文章引用的图片资源（兼容原生 Obsidian `![[图片.png]]` 与标准 `/image/图片.png`）
- `astro-paper.config.ts` — 站点标题、副标题、简介、开源项目卡片与功能配置
- `cloudflare/failover-worker/` — Cloudflare Worker 自动主备切换脚本与单元测试
- `docs/enveloppe-setup.md` — Obsidian Enveloppe 插件发布配置指南
- `docs/dns-failover-setup.md` — 腾讯云注册 + Cloudflare DNS & Worker 主备切换配置指南

## 本地开发与验证

```bash
pnpm install
pnpm dev      # 本地预览（默认 http://localhost:4321）
pnpm test     # 运行 Remark Obsidian 插件与 Cloudflare Worker 单元测试
pnpm build    # 类型检查 + Astro 构建 + Pagefind 中文全文索引
pnpm verify   # 校验隐私防泄露、全量历史 URL、AI 徽标、系列排序与索引产物
```
