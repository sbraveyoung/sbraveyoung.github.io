import fs from "node:fs";
import path from "node:path";

function resolveProjectRoot(explicitRoot) {
  if (explicitRoot) return explicitRoot;
  const cwd = process.cwd();
  if (
    fs.existsSync(path.join(cwd, "src/content/pages/site.md")) ||
    fs.existsSync(path.join(cwd, "src/content/post"))
  ) {
    return cwd;
  }
  return path.resolve(import.meta.dirname, "../..");
}

function parseScalar(raw) {
  const s = raw.trim();
  if (s === "") return "";
  if (
    (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
    (s.startsWith("'") && s.endsWith("'") && s.length >= 2)
  ) {
    return s
      .slice(1, -1)
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'")
      .replace(/\\\\/g, "\\");
  }
  if (s === "true") return true;
  if (s === "false") return false;
  if (s === "null" || s === "~") return null;
  if (/^-?\d+$/.test(s)) return Number(s);
  if (s.startsWith("[") && s.endsWith("]")) {
    const inner = s.slice(1, -1).trim();
    if (!inner) return [];
    return inner
      .split(",")
      .map(item => parseScalar(item))
      .filter(v => v !== "");
  }
  return s;
}

function splitKeyValue(line) {
  const idx = line.indexOf(":");
  if (idx <= 0) return null;
  const key = line.slice(0, idx).trim();
  if (!/^[A-Za-z0-9_-]+$/.test(key)) return null;
  const val = line.slice(idx + 1).trim();
  return { key, val };
}

/**
 * Deterministic zero-dependency parser for the YAML front-matter subset used
 * by Obsidian notes (`site.md` and blog posts): top-level scalars, nested
 * scalar maps (`site:`), scalar lists (`aliases:`, `tags:`), and lists of
 * flat objects (`socials:`, `projects:`, `series:`).
 */
export function parseSimpleFrontmatter(raw) {
  const m = String(raw || "").match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};

  const lines = m[1].split(/\r?\n/);
  const result = {};
  let currentKey = null;
  let currentObjectItem = null;

  for (const rawLine of lines) {
    if (!rawLine.trim() || rawLine.trim().startsWith("#")) continue;

    const indent = rawLine.match(/^(\s*)/)[1].length;
    const trimmed = rawLine.trim();

    if (indent === 0) {
      currentObjectItem = null;
      const kv = splitKeyValue(trimmed);
      if (!kv) continue;
      if (kv.val === "") {
        currentKey = kv.key;
        result[currentKey] = undefined;
      } else {
        currentKey = null;
        result[kv.key] = parseScalar(kv.val);
      }
      continue;
    }

    if (!currentKey) continue;

    if (trimmed.startsWith("- ")) {
      if (!Array.isArray(result[currentKey])) {
        result[currentKey] = [];
      }
      const itemBody = trimmed.slice(2).trim();
      const kv = splitKeyValue(itemBody);
      if (kv) {
        const obj = { [kv.key]: parseScalar(kv.val) };
        result[currentKey].push(obj);
        currentObjectItem = obj;
      } else {
        result[currentKey].push(parseScalar(itemBody));
        currentObjectItem = null;
      }
      continue;
    }

    const kv = splitKeyValue(trimmed);
    if (!kv) continue;

    if (currentObjectItem && Array.isArray(result[currentKey])) {
      currentObjectItem[kv.key] = parseScalar(kv.val);
    } else {
      if (
        result[currentKey] === undefined ||
        Array.isArray(result[currentKey])
      ) {
        result[currentKey] = {};
      }
      result[currentKey][kv.key] = parseScalar(kv.val);
    }
  }

  return result;
}

export function loadLocalSiteData(projectRoot) {
  const root = resolveProjectRoot(projectRoot);
  const siteMdPath = path.join(root, "src/content/pages/site.md");
  if (!fs.existsSync(siteMdPath)) {
    return {
      site: {},
      posts: {},
      features: {},
      socials: [],
      shareLinks: [],
      projects: [],
      series: [],
    };
  }
  const raw = fs.readFileSync(siteMdPath, "utf8");
  const fm = parseSimpleFrontmatter(raw);
  return {
    site: fm.site && typeof fm.site === "object" ? fm.site : {},
    posts: fm.posts && typeof fm.posts === "object" ? fm.posts : {},
    features: fm.features && typeof fm.features === "object" ? fm.features : {},
    socials: Array.isArray(fm.socials) ? fm.socials : [],
    shareLinks: Array.isArray(fm.shareLinks) ? fm.shareLinks : [],
    projects: Array.isArray(fm.projects) ? fm.projects : [],
    series: Array.isArray(fm.series) ? fm.series : [],
  };
}

export function getPublishedSeriesNames(projectRoot) {
  const root = resolveProjectRoot(projectRoot);
  const postsDir = path.join(root, "src/content/post");
  const names = new Set();
  for (const file of walkMarkdown(postsDir)) {
    const raw = fs.readFileSync(file, "utf8");
    const fm = parseSimpleFrontmatter(raw);
    if (fm.publish === false) continue;
    const rel = path.relative(postsDir, file).replace(/\\/g, "/");
    const parts = rel.split("/");
    if (parts.length > 1) {
      names.add(parts[0]);
    }
  }
  return [...names].sort();
}

function walkMarkdown(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name.startsWith(".") || ent.name === "skills") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkMarkdown(full));
    else if (/\.(md|mdx)$/i.test(ent.name) && !ent.name.startsWith("_")) {
      out.push(full);
    }
  }
  return out;
}

function normalizePath(p, trailingSlash = false) {
  const clean = String(p || "")
    .trim()
    .replace(/^\/+|\/+$/g, "");
  if (!clean) return "/";
  return trailingSlash ? `/${clean}/` : `/${clean}`;
}

export function loadLocalPostRedirects(projectRoot) {
  const root = resolveProjectRoot(projectRoot);
  const postsDir = path.join(root, "src/content/post");
  const redirects = {};

  for (const file of walkMarkdown(postsDir)) {
    const raw = fs.readFileSync(file, "utf8");
    const fm = parseSimpleFrontmatter(raw);
    if (fm.publish === false) continue;
    if (!fm.url || !Array.isArray(fm.aliases) || fm.aliases.length === 0) {
      continue;
    }
    const target = normalizePath(fm.url, true);
    for (const alias of fm.aliases) {
      if (typeof alias !== "string" || !alias.trim()) continue;
      const from = normalizePath(alias, false);
      if (from !== "/" && `${from}/` !== target) {
        redirects[from] = target;
      }
    }
  }

  return redirects;
}

export function buildCloudflareRedirectsFile(redirectsMap) {
  const lines = [];
  for (const [from, to] of Object.entries(redirectsMap)) {
    const cleanFrom = normalizePath(from, false);
    lines.push(`${cleanFrom} ${to} 301`);
    lines.push(`${cleanFrom}/ ${to} 301`);
  }
  return lines.length > 0 ? `${lines.join("\n")}\n` : "";
}
