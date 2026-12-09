import fs from "node:fs";
import path from "node:path";
import {
  loadLocalSiteData,
  getPublishedSeriesNames,
} from "../src/utils/localSiteSource.js";

const PROJECT_ROOT = path.resolve(import.meta.dirname, "..");
const CONTENT_DIR = path.join(PROJECT_ROOT, "src/content");
const POSTS_DIR = path.join(CONTENT_DIR, "post");
const PAGES_DIR = path.join(CONTENT_DIR, "pages");
const DIST_DIR = path.join(PROJECT_ROOT, "dist");
const PUBLIC_IMAGE_DIR = path.join(PROJECT_ROOT, "public/image");

const failures = [];
function assert(cond, msg) {
  if (!cond) failures.push(msg);
  else console.log(`  PASS: ${msg}`);
}

function walkMarkdown(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkMarkdown(full));
    else if (/\.(md|mdx)$/i.test(ent.name) && !ent.name.startsWith("_")) {
      out.push(full);
    }
  }
  return out;
}

function parseFrontmatterBlock(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? m[1] : "";
}

function extractScalar(fm, key) {
  const re = new RegExp(`^${key}\\s*:\\s*(.+?)\\s*$`, "m");
  const m = fm.match(re);
  if (!m) return undefined;
  return m[1].replace(/^["']|["']$/g, "").trim();
}

console.log("=== 1. Public Repository Privacy Guard ===");
const allPostFiles = walkMarkdown(POSTS_DIR);
const allPageFiles = walkMarkdown(PAGES_DIR);
const allContentFiles = [...allPostFiles, ...allPageFiles];

assert(
  !fs.existsSync(path.join(POSTS_DIR, "skills")),
  "Excluded internal directory src/content/post/skills is absent from public repo"
);

const privateLeaks = [];
const expectedPublicUrls = [];
for (const file of allContentFiles) {
  const rel = path.relative(CONTENT_DIR, file).replace(/\\/g, "/");
  const raw = fs.readFileSync(file, "utf8");
  const fm = parseFrontmatterBlock(raw);
  const draft = extractScalar(fm, "draft");
  const publish = extractScalar(fm, "publish");
  const hidden = extractScalar(fm, "hidden");
  const priv = extractScalar(fm, "private");
  if (
    draft === "true" ||
    publish === "false" ||
    hidden === "true" ||
    priv === "true"
  ) {
    privateLeaks.push({ rel, draft, publish, hidden, priv });
    continue;
  }
  const url = extractScalar(fm, "url");
  if (url && rel !== "pages/site.md") expectedPublicUrls.push(url);
}
assert(
  privateLeaks.length === 0,
  `Zero draft/unpublished/hidden/private notes committed in public src/content/ (checked ${allContentFiles.length} files)`
);
if (privateLeaks.length > 0) {
  console.error("  Leaked private notes:", privateLeaks);
}

console.log("\n=== 2. Homepage & Production Domain Checks ===");
const indexPath = path.join(DIST_DIR, "index.html");
assert(fs.existsSync(indexPath), "dist/index.html exists");
const indexHtml = fs.readFileSync(indexPath, "utf8");
assert(
  indexHtml.includes("sbraveyoung · 字里行间"),
  "dist/index.html contains site title"
);
assert(
  indexHtml.includes("阅读 · 思考 · 实践"),
  "dist/index.html contains subtitle"
);
assert(
  indexHtml.includes("轻舟") &&
    indexHtml.includes("https://qingzhou-app.github.io/qingzhou/") &&
    indexHtml.includes("/post/qingzhou/"),
  "dist/index.html renders 轻舟 · Qingzhou project card with intro post link"
);
assert(
  indexHtml.includes("OpenStage") &&
    indexHtml.includes("https://sbrave.cn/openstage/") &&
    indexHtml.includes("/post/openstage/"),
  "dist/index.html renders OpenStage project card with intro post link"
);
assert(
  indexHtml.includes("https://sbrave.cn") && !indexHtml.includes("127.0.0.1"),
  "dist/index.html uses production domain https://sbrave.cn with zero localhost leaks"
);

console.log("\n=== 3. Exhaustive Public URL Coverage Check ===");
const missingUrls = [];
for (const u of expectedPublicUrls) {
  const clean = u.replace(/^\/+|\/+$/g, "");
  const htmlPath = path.join(DIST_DIR, clean, "index.html");
  if (!fs.existsSync(htmlPath) || fs.statSync(htmlPath).size < 500) {
    missingUrls.push(u);
  }
}
assert(
  expectedPublicUrls.length >= 15 && missingUrls.length === 0,
  `All ${expectedPublicUrls.length} custom-URL public pages built cleanly (missing: ${missingUrls.length})`
);
if (missingUrls.length > 0) {
  console.error("  Missing URLs:", missingUrls);
}

console.log("\n=== 4. Front-matter, Obsidian Image, Diagrams & Redirect Checks ===");
const goPerfHtml = fs.readFileSync(
  path.join(DIST_DIR, "post/78eb32d6/59d7b3a8/index.html"),
  "utf8"
);
assert(
  goPerfHtml.includes("/image/gogc.png") &&
    goPerfHtml.includes("/image/go-gc-url-index-opt.svg") &&
    !goPerfHtml.includes("![[gogc.png]]"),
  "Obsidian embeds resolved to /image/gogc.png and /image/go-gc-url-index-opt.svg"
);
assert(
  !goPerfHtml.includes("data-ai-badge"),
  "Post without ai field renders no AI badge"
);

const evolveHtml = fs.readFileSync(
  path.join(DIST_DIR, "post/77a668/index.html"),
  "utf8"
);
assert(
  evolveHtml.includes("AI 辅助") &&
    evolveHtml.includes("/image/blog-evolution-timeline.svg") &&
    evolveHtml.includes("/image/blog-failover-flow.svg"),
  "Merged 我的博客演进历程 renders 'AI 辅助' plus static and animated architecture SVGs"
);

const legacyEvolve2Path = path.join(DIST_DIR, "post/blog-evolve-2/index.html");
assert(
  fs.existsSync(legacyEvolve2Path) &&
    fs.readFileSync(legacyEvolve2Path, "utf8").includes("/post/77a668/"),
  "Legacy /post/blog-evolve-2 redirects cleanly to /post/77a668/ (driven by post aliases)"
);

const cfRedirectsPath = path.join(DIST_DIR, "_redirects");
assert(
  fs.existsSync(cfRedirectsPath) &&
    fs.readFileSync(cfRedirectsPath, "utf8").includes("/post/blog-evolve-2 /post/77a668/ 301"),
  "dist/_redirects generated dynamically from local post aliases"
);

assert(
  fs.existsSync(path.join(PAGES_DIR, "site.md")),
  "Local single source of truth src/content/pages/site.md is synced"
);
const localSite = loadLocalSiteData(PROJECT_ROOT);
const configuredSeries = localSite.series.map(s => s.name).sort();
const actualSeries = getPublishedSeriesNames(PROJECT_ROOT);
assert(
  JSON.stringify(configuredSeries) === JSON.stringify(actualSeries),
  `site.md series list (${configuredSeries.join(", ")}) matches actual src/content/post/ series folders 1-to-1`
);

const qingzhouHtml = fs.readFileSync(
  path.join(DIST_DIR, "post/qingzhou/index.html"),
  "utf8"
);
assert(
  qingzhouHtml.includes("AI 生成") &&
    qingzhouHtml.includes("开源作品") &&
    qingzhouHtml.includes("/image/qingzhou-dual-showcase.gif") &&
    qingzhouHtml.includes("/image/qingzhou-arch-50mb.svg") &&
    qingzhouHtml.includes("https://github.com/qingzhou-app/qingzhou/issues"),
  "Qingzhou intro post renders badge, category, animated GIF, architecture SVG, and feedback link"
);

const openstageHtml = fs.readFileSync(
  path.join(DIST_DIR, "post/openstage/index.html"),
  "utf8"
);
assert(
  openstageHtml.includes("AI 生成") &&
    openstageHtml.includes("开源作品") &&
    openstageHtml.includes("/image/openstage-stages-demo.gif") &&
    openstageHtml.includes("/image/openstage-tabstack-demo.gif") &&
    openstageHtml.includes("/image/openstage-arch-stages.svg") &&
    openstageHtml.includes("https://github.com/sbraveyoung/openstage/issues"),
  "OpenStage intro post renders badge, category, animated GIFs, architecture SVG, and feedback link"
);

const liveLowHtml = fs.readFileSync(
  path.join(DIST_DIR, "post/ea5ffd86/af1830cd/index.html"),
  "utf8"
);
assert(
  liveLowHtml.includes("音视频系列") &&
    liveLowHtml.includes("/image/live-latency-comparison.svg") &&
    liveLowHtml.includes("/image/llhls-partial-segments-anim.svg"),
  "Subfolder group '音视频系列' and newly added static/animated diagrams render cleanly"
);

console.log("\n=== 5. Assets, Search, RSS & Sitemap Checks ===");
const pubImages = fs.existsSync(PUBLIC_IMAGE_DIR)
  ? fs
      .readdirSync(PUBLIC_IMAGE_DIR)
      .filter(f => fs.statSync(path.join(PUBLIC_IMAGE_DIR, f)).isFile())
  : [];
const missingImgs = pubImages.filter(
  f => !fs.existsSync(path.join(DIST_DIR, "image", f))
);
assert(
  pubImages.length > 0 && missingImgs.length === 0,
  `All ${pubImages.length} public/image assets copied to dist/image/`
);
assert(
  fs.existsSync(path.join(DIST_DIR, "pagefind/pagefind.js")),
  "dist/pagefind/pagefind.js exists"
);
assert(
  fs.existsSync(path.join(DIST_DIR, "search/index.html")),
  "dist/search/index.html exists"
);
assert(
  fs.existsSync(path.join(DIST_DIR, "archives/index.html")),
  "dist/archives/index.html exists"
);
assert(
  fs.existsSync(path.join(DIST_DIR, "tags/index.html")),
  "dist/tags/index.html exists"
);
assert(
  fs.existsSync(path.join(DIST_DIR, "series/index.html")),
  "dist/series/index.html exists"
);
assert(
  fs.existsSync(path.join(DIST_DIR, "series/音视频系列/index.html")) &&
    fs.existsSync(path.join(DIST_DIR, "series/具体技术（AI时代大可不必去看了）/index.html")),
  "Series detail pages (/series/音视频系列/ and /series/具体技术（AI时代大可不必去看了）/) built cleanly"
);
const aboutHtml = fs.readFileSync(path.join(DIST_DIR, "about/index.html"), "utf8");
assert(
  aboutHtml.includes('id="timeline"') &&
    aboutHtml.includes("2026") &&
    aboutHtml.includes("2016 – 2017") &&
    !aboutHtml.includes("/series/AI"),
  "dist/about/index.html renders reverse-chronological timeline with zero dead unpublished series links"
);
assert(
  fs.existsSync(path.join(DIST_DIR, "rss.xml")) &&
    fs
      .readFileSync(path.join(DIST_DIR, "rss.xml"), "utf8")
      .includes("https://sbrave.cn/post/78eb32d6/59d7b3a8/"),
  "dist/rss.xml exists with production https://sbrave.cn URLs"
);
assert(
  fs.existsSync(path.join(DIST_DIR, "sitemap-index.xml")),
  "dist/sitemap-index.xml exists"
);

if (failures.length > 0) {
  console.error(`\nVERIFICATION FAILED (${failures.length}):`);
  for (const f of failures) console.error("  -", f);
  process.exit(1);
} else {
  console.log("\nALL PRODUCTION VERIFICATION CHECKS PASSED!");
}
