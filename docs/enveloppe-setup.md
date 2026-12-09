# Obsidian Enveloppe 插件发布配置指南

本博客已迁移为 **Astro + AstroPaper** 架构，文章源文件与 Obsidian 笔记库（`blog/`）保持 1:1 相对路径映射，使用社区插件 **Enveloppe**（注册表 ID：`obsidian-mkdocs-publisher`）一键发布公开文章。

## 1. 本机已预装与预配置项（无需手动重填）

以下文件已直接落盘至本机 Obsidian 笔记库：
- 插件运行文件（**Enveloppe v7.8.2**）：`~/Library/Mobile Documents/iCloud~md~obsidian/Documents/sbraveyoung/.obsidian/plugins/obsidian-mkdocs-publisher/{manifest.json,main.js,styles.css}`
- 已在 `.obsidian/community-plugins.json` 中自动启用 `obsidian-mkdocs-publisher`
- 已生成预配置文件 `data.json`，以下非密钥配置已全部填好：
  - 目标仓库：`sbraveyoung/sbraveyoung.github.io`，分支 `master`，自动合并 PR
  - 路径策略：`Obsidian path` + `defaultName: src/content` + 正则改写 `/^src\/content\/blog(?=\/|$)/` → `src/content`（确保 `blog/post/xxx.md` 精准覆盖 `src/content/post/xxx.md`，`blog/pages/about.md` 覆盖 `src/content/pages/about.md`）
  - 附件上传：开启，目录 `public/image`
  - 发布开关字段：`publish`（仅上传 `publish: true` 的文章）
  - 三重排除保护（`excludedFolder`）：`blog/post/skills`、`/_folder\.md$/`、`/^(?!blog\/(post|pages)\/)/`（仅允许 `blog/post/` 与 `blog/pages/`，自动屏蔽其他笔记库目录与内部文档）
  - 自动清理（`autoclean`）：开启，并显式排除 `docs`、`cloudflare`、`src/pages` 等代码目录

## 2. 唯一需要手动完成的步骤：填入 GitHub Token

1. 打开直达链接创建 Fine-grained Token：`https://github.com/settings/personal-access-tokens/new`（已有 Token 可在 `https://github.com/settings/personal-access-tokens` 直接补勾权限，无需重新生成）。
2. **Repository access**：仅选择 `sbraveyoung/sbraveyoung.github.io`。
3. **Permissions → Repository permissions**（**两项必勾！**）：
   - **Contents**：`Read and write`（推送文章与图片）
   - **Pull requests**：`Read and write`（Enveloppe 发布时会自动创建并合并 PR，缺这项会在发布时报 403）
   - （`Metadata: Read-only` 会由 GitHub 自动选中）
4. 生成并复制 Token → 打开 Obsidian → **设置（`Cmd+,`）→ 第三方插件 → Enveloppe → GitHub Config → GitHub Token** → 点击 Secret 选择框新建/关联密钥并粘贴 Token。
5. **重要（避开 Enveloppe v7.8.2 命令面板缓存 Bug）**：保存密钥后，请直接点击设置页内的 **`Test connection` 按钮**（或先 `Cmd+Q` 重启 Obsidian 再用命令面板运行 `Enveloppe: Test the connection`），因为 Enveloppe 的命令面板回调在启动时会缓存旧 `octokit` 实例。
6. 若 Fine-grained Token 仍提示校验失败（或遇到国内网络问题），可改用 Enveloppe 设置页内置的 Classic Token 直达链接：`https://github.com/settings/tokens/new?scopes=repo,workflow`（只勾选 `repo` 即可）。

## 3. 日常写作与隐私保护

- **写草稿**：保持 `draft: true`、`publish: false`（留在 iCloud 笔记库，Enveloppe 不会上传）。
- **正式发布**：改为 `draft: false`、`publish: true`，调用命令面板 **`Enveloppe: Upload single current active note`**。
- **隐私双保险**：GitHub Actions 与 Cloudflare Pages 构建均会执行 `pnpm verify`，误传草稿/私密/`post/skills` 时立即报错阻断部署。
