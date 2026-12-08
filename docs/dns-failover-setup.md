# 域名主备切换配置指南（腾讯云注册 + Cloudflare DNS & Worker 自动容灾）

本方案采用 **域名留在腾讯云续费（0 转出成本）+ NS（权威域名服务器）切换至 Cloudflare 免费 DNS + Cloudflare Worker 自动主备切换**，实现：
- **主站**：Cloudflare Pages（全球边缘加速，国内与海外访问更快）
- **备站**：GitHub Pages（每次 `git push` 由 GitHub Actions 同步双发）
- **容灾**：主站出现 `5xx`、超时（>4s）或不可达时，Worker 自动毫秒级回源 GitHub Pages
- **子站点保活**：`/openstage/*` 与 `/uptime/*` 自动透明代理到 `https://sbraveyoung.github.io`，完全不断流

---

## 第一步：在 Cloudflare 创建 Pages 项目并开通 CI 双发

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)：
   - 左侧 **Workers & Pages → Create → Pages → Create using direct upload**（或直接空建项目），项目名填写 **`sbraveyoung-blog`**（与 `.github/workflows/deploy.yml` 默认值一致）。
   - 记录右侧边栏中的 **Account ID（账号 ID）**。
2. 创建 Cloudflare API Token（令牌）：
   - 右上角头像 → **My Profile → API Tokens → Create Token → Edit Cloudflare Workers**（或自定义模板，勾选 **Account → Cloudflare Pages: Edit** 与 **Workers Scripts: Edit**）。
   - 复制生成的 Token。
3. 在 GitHub 仓库 `sbraveyoung/sbraveyoung.github.io` 添加 2 个 Secrets（密钥）：
   - 打开 **Settings → Secrets and variables → Actions → New repository secret**：
     - `CLOUDFLARE_API_TOKEN` = 第 2 步生成的 Token
     - `CLOUDFLARE_ACCOUNT_ID` = 第 1 步记录的 Account ID
4. 在 GitHub Actions 手动重跑一次 `Deploy Blog`（或下次提交），确认 **`deploy-cloudflare-pages`** 与 **`deploy-github-pages`** 双绿；访问 `https://sbraveyoung-blog.pages.dev` 确认主站可打开。

---

## 第二步：腾讯云保留注册，仅把 NS 切换至 Cloudflare 免费 DNS

1. 在 Cloudflare Dashboard 点击 **Add a site（添加站点）**，输入 **`sbrave.cn`**，选择 **Free（免费版）**。
2. Cloudflare 会自动扫描现有 DNS 记录（请核对邮箱 MX 等历史记录是否完整带入），随后给出 2 条 Cloudflare NS 地址（例如 `xxx.ns.cloudflare.com`、`yyy.ns.cloudflare.com`）。
3. 在 Cloudflare DNS 记录中确保存在以下代理记录（橙色云朵 **Proxied**，用于触发 Worker 路由）：
   - `A` 记录 `@` → `192.0.2.1`（Proxied，仅占位触发 Worker 拦截，实际流量全由 Worker 转发）
   - `A` 记录 `www` → `192.0.2.1`（Proxied，由 Worker 301 重定向至 `https://sbrave.cn`）
4. 登录 **腾讯云控制台 → 域名注册 → `sbrave.cn` → 修改 DNS 服务器**，替换为 Cloudflare 给出的 2 条 NS 地址并保存（等待约 5～30 分钟生效，期间原站点不中断）。
5. 在 Cloudflare **SSL/TLS → Overview** 确认加密模式为 **Full (strict)**。

---

## 第三步：部署 Cloudflare Worker 主备路由脚本

在本地仓库根目录执行：

```bash
cd cloudflare/failover-worker
npx wrangler login
npx wrangler deploy
```

部署完成后，Worker 会自动接管 `sbrave.cn/*` 与 `www.sbrave.cn/*`。

---

## 第四步：解除 GitHub Pages 的 CNAME 跳转（消除重定向环）

> **重要**：只有在第三步 Worker 上线后才执行本步，确保切换全程零停机！

1. 打开 GitHub 仓库 `sbraveyoung/sbraveyoung.github.io` → **Settings → Secrets and variables → Actions → Variables（注意是 Variables 不是 Secrets）**：
   - 新建变量 `DISABLE_GH_PAGES_CNAME` = **`true`**。
2. 打开 **Settings → Pages → Custom domain**：
   - 清空 `sbrave.cn` 并保存（这样 `https://sbraveyoung.github.io/` 及 `/openstage/`、`/uptime/` 会直接返回 `200 OK`，不再 301 跳回 `sbrave.cn`）。
3. 重新触发一次 `Deploy Blog` 工作流完成同步。

---

## 第五步：实测验证（4 条命令）

```bash
# 1. 验证主站命中 Cloudflare Pages（响应头 X-Blog-Origin: cloudflare-pages）
curl -I https://sbrave.cn/

# 2. 验证 www 规范跳转至主域名（301 -> https://sbrave.cn/）
curl -I https://www.sbrave.cn/

# 3. 验证子站点透明代理（响应头 X-Blog-Origin: github-pages-subsite）
curl -I https://sbrave.cn/openstage/
curl -I https://sbrave.cn/uptime/

# 4. 验证备站直连可用（应急直达入口）
curl -I https://sbraveyoung.github.io/
```
