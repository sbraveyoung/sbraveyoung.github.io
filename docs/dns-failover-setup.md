# 域名主备切换配置指南（腾讯云注册 + Cloudflare Pages Connect to Git & Worker 自动容灾）

本方案采用 **域名留在腾讯云续费 + NS（权威域名服务器）切换至 Cloudflare 免费 DNS + Cloudflare Pages 直接连接 Git 仓库 + Cloudflare Worker 自动主备切换**：
- **主站**：Cloudflare Pages（直接 Connect to Git，**无需配置 API Token 或 GitHub Secrets**，且构建流水线与 GitHub Actions 相互独立）
- **备站**：GitHub Pages（每次推送 `master` 自动构建部署）
- **容灾**：主站 `5xx`、超时（>4s）或不可达时，Worker 自动毫秒级回源 GitHub Pages
- **OpenStage 同步容灾**：支持为 `/openstage/*` 单独配置 Cloudflare Pages 主站并自动回源 GitHub Pages（`uptime` 旧监控页建议舍弃）

---

## 第一步：在 Cloudflare Pages 直接 Connect to Git（无需上传本地文件）

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → 左侧 **Workers & Pages → Create → Pages → Connect to Git**（选择 GitHub 并授权仓库 `sbraveyoung/sbraveyoung.github.io`）。
2. 构建参数填写：
   - **Project name（项目名）**：`sbraveyoung-blog`（访问地址将为 `https://sbraveyoung-blog.pages.dev`）
   - **Production branch（生产分支）**：`master`
   - **Build command（构建命令）**：`pnpm build && pnpm verify`
   - **Build output directory（输出目录）**：`dist`
   - **Environment variables（环境变量）**：添加 `NODE_VERSION` = `22`（`package.json` 已声明 `packageManager: pnpm@11.10.0`，Cloudflare 会自动拉起 pnpm 11）
3. 点击 **Save and Deploy**，等待首次构建完成并确认 `https://sbraveyoung-blog.pages.dev` 可正常打开。

### （可选）让 `OpenStage` 一起享受主备容灾

1. 同样在 Cloudflare Pages 点击 **Connect to Git**，选择 `sbraveyoung/openstage`：
   - **Project name**：`sbraveyoung-openstage`
   - **Production branch**：`main`
   - **Build command**：`mkdir -p _cf/openstage && cp -a site/* _cf/openstage/`
   - **Build output directory**：`_cf`
2. 首次部署完成后，确认 `https://sbraveyoung-openstage.pages.dev/openstage/` 可正常打开。
3. 打开本仓库 `cloudflare/failover-worker/wrangler.toml`，将 `OPENSTAGE_PRIMARY_ORIGIN` 改为 `"https://sbraveyoung-openstage.pages.dev"` 后执行第三步部署 Worker；不配置该项时 Worker 默认将 `/openstage/*` 透传至 GitHub Pages，同样不中断。

---

## 第二步：腾讯云保留注册，仅将 NS 切换至 Cloudflare 免费 DNS

1. 在 Cloudflare Dashboard 点击 **Add a site（添加站点）**，输入 `sbrave.cn`，选择 **Free（免费版）**。
2. 进入 Cloudflare 的 **DNS → Records（解析记录）**：
   - 核对历史邮箱 MX 等记录是否完整带入；
   - **如果不存在 `@` 和 `www` 的 `A` 记录，请手动添加以下两条占位记录**（必须开启橙色云朵 **Proxied**，仅用于让流量进入 Cloudflare 边缘并触发 Worker 拦截，不会真正发往 `192.0.2.1`）：
     - Type: `A` ｜ Name: `@` ｜ IPv4 address: `192.0.2.1` ｜ Proxy status: **Proxied（橙色云朵）**
     - Type: `A` ｜ Name: `www` ｜ IPv4 address: `192.0.2.1` ｜ Proxy status: **Proxied（橙色云朵）**
3. 登录 **腾讯云控制台 → 域名注册 → `sbrave.cn` → 修改 DNS 服务器**，替换为 Cloudflare 给出的 2 条 NS 地址并保存（生效通常需 5～30 分钟）。
4. 在 Cloudflare **SSL/TLS → Overview** 确认加密模式为 **Full (strict)**。

---

## 第三步：部署 Cloudflare Worker 主备路由脚本

> **说明**：当主站部署在 Cloudflare Workers Static Assets（`https://sbraveyoung-blog.sbraveyoung.workers.dev`）时，`cloudflare/failover-worker/wrangler.toml` 已通过 `[[services]]` 配置 `PRIMARY_BLOG -> sbraveyoung-blog` 的 **Service Binding（同账号 Worker 内部直连绑定）**，避免同账号互调 `.workers.dev` 触发 Cloudflare Error 1042。

在本地仓库根目录执行：

```bash
cd cloudflare/failover-worker
npx wrangler login
npx wrangler deploy
```

部署完成后，Worker 会自动接管 `sbrave.cn/*` 与 `www.sbrave.cn/*`。

---

## 第四步：解除 GitHub Pages 的 CNAME 跳转（消除重定向环）

> **注意**：务必在第三步 Worker 上线并验证通畅后再执行本步，保证零停机切换。

1. 打开 GitHub 仓库 `sbraveyoung/sbraveyoung.github.io` → **Settings → Secrets and variables → Actions → Variables**：
   - 新建变量 `DISABLE_GH_PAGES_CNAME` = `true`。
2. 打开 **Settings → Pages → Custom domain**：
   - 清空 `sbrave.cn` 并保存（此时 `https://sbraveyoung.github.io/` 及 `/openstage/` 会直接返回 `200 OK`，不再 301 跳回 `sbrave.cn`）。
3. 手动重跑一次 GitHub Actions `Deploy Blog` 工作流完成同步。

---

## 第五步：实测验证

```bash
# 1. 验证主站命中 Cloudflare 主源（X-Blog-Origin: cloudflare-pages，经 PRIMARY_BLOG Service Binding 内部直连 sbraveyoung-blog.sbraveyoung.workers.dev）
curl -I https://sbrave.cn/

# 2. 验证 www 规范跳转至主域名（301 -> https://sbrave.cn/）
curl -I https://www.sbrave.cn/

# 3. 验证 OpenStage（已接 CF 主站时返回 cloudflare-pages-openstage，否则 github-pages-subsite）
curl -I https://sbrave.cn/openstage/

# 4. 验证 GitHub Pages 备站直连可用（应急兜底入口）
curl -I https://sbraveyoung.github.io/
```
