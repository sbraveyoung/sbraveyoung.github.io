# Obsidian Enveloppe 插件发布配置指南

本博客已迁移为 **Astro + AstroPaper** 架构，文章源文件与 Obsidian 笔记库（`blog/`）保持 1:1 相对路径映射，使用社区插件 **Enveloppe**（注册表 ID：`obsidian-mkdocs-publisher`，原名 GitHub Publisher）一键发布公开文章。

## 1. 启用已安装的 Enveloppe 插件

官方最新发行版 **Enveloppe v7.8.2**（`manifest.json`、`main.js`、`styles.css`）已直接安装至本机笔记库插件目录：
`~/Library/Mobile Documents/iCloud~md~obsidian/Documents/sbraveyoung/.obsidian/plugins/obsidian-mkdocs-publisher/`

1. 重启 Obsidian（或在 **设置 → 第三方插件** 点击刷新按钮）。
2. 在 **已安装插件** 列表中找到 **Enveloppe** 并打开开关启用（手机端会随 iCloud 同步，或通过已安装的 BRAT 插件添加 `Enveloppe/obsidian-enveloppe`）。
3. 确认发布正常后，可关闭旧版 `Gobog Sync`（`gobog-obsidian`）。

## 2. 创建 GitHub Token（令牌）

1. 访问 GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**。
2. **Repository access**：仅选择 `sbraveyoung/sbraveyoung.github.io`。
3. **Permissions**：仅勾选 **Contents: Read and write**。
4. 生成并复制 Token，在 Enveloppe 设置中粘贴（切勿提交到公开仓库）。

## 3. Enveloppe 关键配置项（逐项对照填写）

### GitHub 配置（GitHub Config）

| 配置项 | 填写值 | 说明 |
| :--- | :--- | :--- |
| Repository Name（仓库名） | `sbraveyoung.github.io` | 目标公开博客仓库 |
| GitHub Username（用户名） | `sbraveyoung` | 你的 GitHub 账号 |
| Main branch（主分支） | `master` | 仓库默认分支 |
| GitHub Token | *第 2 步生成的 Token* | 仅限单仓库读写权限 |
| Automatically merge pull request | **开启** | 直接合并进 `master` 触发自动双发 |

### 上传路径（Upload Configuration）

| 配置项 | 填写值 | 说明 |
| :--- | :--- | :--- |
| Folder behavior（目录策略） | **Obsidian path**（保留笔记库层级） | 与本仓库 `src/content/post/`、`src/content/pages/` 1:1 对应 |
| Default folder（仓库目标根目录） | `src/content` | `blog/post/xxx.md` 会精准落到 `src/content/post/xxx.md` |
| Root folder（笔记库根前缀） | `blog` | 自动剥离笔记库顶层 `blog/` 前缀 |
| Share key（发布开关键名） | `publish` | 仅同步 `publish: true` 的公开笔记 |
| **Excluded folders（排除目录，必配！）** | `blog/post/skills` | `post/skills/` 内部运维文档单篇虽标有 `publish: true`，但目录级 `_folder.md` 为 `hidden: true`，**必须加入排除列表（或直接移出 `blog/post/` 归档）** |
| Autoclean（自动清理取消发布的文章） | **开启** | 文章改为 `publish: false` 或删除时，同步从公开仓库移除 |

### 图片与附件（Embed / Attachment）

| 配置项 | 填写值 | 说明 |
| :--- | :--- | :--- |
| Transfer attachments（上传引用图片） | **开启** | 自动追踪正文中引用的图片并上传 |
| Default attachment folder（仓库图片目录） | `public/image` | 所有图片集中存放到 `public/image/` |
| Convert wikilinks / image links | 开启或关闭均可 | 本站内置 `remarkObsidian` 插件，**保留原生 `![[图片.png]]` 也能自动渲染为 `/image/图片.png`** |

## 4. 日常写作与隐私保护

- **写草稿**：保持 `draft: true`、`publish: false`（留在 iCloud 笔记库，Enveloppe 不会上传）。
- **正式发布**：改为 `draft: false`、`publish: true`，调用命令面板 **`Enveloppe: Upload single current active note`**。
- **隐私双保险**：GitHub Actions 与 Cloudflare Pages 构建均会执行 `pnpm verify`，误传草稿/私密/`post/skills` 时立即报错阻断部署。
