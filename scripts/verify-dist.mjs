import fs from "node:fs";
import path from "node:path";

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
  const re = new RegExp(`^\\s*${key}\\s*:\\s*(.+?)\\s*$`, "m");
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
  if (url) expectedPublicUrls.push(url);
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
    indexHtml.includes("https://qingzhou-app.github.io/qingzhou/"),
  "dist/index.html renders 轻舟 · Qingzhou project card"
);
assert(
  indexHtml.includes("OpenStage") &&
    indexHtml.includes("https://sbrave.cn/openstage/"),
  "dist/index.html renders OpenStage project card"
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
  expectedPublicUrls.length >= 107 && missingUrls.length === 0,
  `All ${expectedPublicUrls.length} custom-URL public pages built cleanly (missing: ${missingUrls.length})`
);
if (missingUrls.length > 0) {
  console.error("  Missing URLs:", missingUrls);
}

console.log("\n=== 4. Front-matter, Obsidian Image & Series Checks ===");
const hexHtml = fs.readFileSync(
  path.join(DIST_DIR, "post/f36e7355/index.html"),
  "utf8"
);
assert(
  hexHtml.includes("/image/git-flow.png") && !hexHtml.includes("![[git-flow.png]]"),
  "Obsidian ![[git-flow.png]] embed resolved to /image/git-flow.png"
);
assert(
  !hexHtml.includes("data-ai-badge"),
  "ai: false post renders no AI badge"
);

const aiAssistedHtml = fs.readFileSync(
  path.join(DIST_DIR, "post/31477598/5cf17527/index.html"),
  "utf8"
);
assert(
  aiAssistedHtml.includes("AI 辅助"),
  "ai: 'assisted' renders 'AI 辅助'"
);
assert(
  aiAssistedHtml.includes("AI入门到精通系列"),
  "Subfolder group 'AI入门到精通系列' auto-derived from src/content/post/ path"
);

const aiTrueHtml = fs.readFileSync(
  path.join(DIST_DIR, "post/blog-evolve-2/index.html"),
  "utf8"
);
assert(aiTrueHtml.includes("AI 辅助"), "ai: true renders 'AI 辅助'");

const aiGenHtml = fs.readFileSync(
  path.join(DIST_DIR, "post/obsidian-to-gobog/index.html"),
  "utf8"
);
assert(
  aiGenHtml.includes("AI 生成") && aiGenHtml.includes("工具与写作"),
  "ai: 'generated' renders 'AI 生成' and category '工具与写作'"
);

const offer101Html = fs.readFileSync(
  path.join(DIST_DIR, "post/offer/101/index.html"),
  "utf8"
);
const idx1 = offer101Html.indexOf("面试题1：赋值运算符函数");
const idx10 = offer101Html.indexOf("面试题10：二进制中1的个数（当前阅读）");
const idx42 = offer101Html.indexOf("面试题42：反转单词顺序 VS 左旋转字符串");
assert(
  offer101Html.includes("剑指offer系列") && idx1 > 0 && idx10 > idx1 && idx42 > idx10,
  "剑指offer系列 auto-derived from folder and sorted ascending by order (#1 < #10 < #42)"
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
  fs.existsSync(path.join(DIST_DIR, "series/剑指offer系列/index.html")) &&
    fs.existsSync(path.join(DIST_DIR, "series/AI入门到精通系列/index.html")),
  "Series detail pages (/series/剑指offer系列/ and /series/AI入门到精通系列/) built cleanly"
);
const aboutHtml = fs.readFileSync(path.join(DIST_DIR, "about/index.html"), "utf8");
assert(
  aboutHtml.includes('id="timeline"') &&
    aboutHtml.includes("2026") &&
    aboutHtml.includes("2016 – 2017"),
  "dist/about/index.html renders reverse-chronological timeline with single-year and range entries"
);
assert(
  fs.existsSync(path.join(DIST_DIR, "rss.xml")) &&
    fs
      .readFileSync(path.join(DIST_DIR, "rss.xml"), "utf8")
      .includes("https://sbrave.cn/post/f36e7355/"),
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
