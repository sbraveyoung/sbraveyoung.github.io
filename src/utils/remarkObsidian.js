import path from "node:path";

const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|avif|svg|bmp|ico)$/i;
const WIKI_IMAGE_RE = /!\[\[([^\]]+)\]\]/g;
const RESOURCE_IMAGE_RE = /^(?:\.\.?\/)*\/?resource\/image\/(.+)$/i;

function resolveImageUrl(target) {
  const cleaned = target.trim().replace(/\\/g, "/");
  const base = path.posix.basename(cleaned);
  return `/image/${encodeURI(base)}`;
}

function splitWikiImageText(value) {
  WIKI_IMAGE_RE.lastIndex = 0;
  let match;
  let lastIndex = 0;
  const out = [];

  while ((match = WIKI_IMAGE_RE.exec(value)) !== null) {
    const rawInner = match[1].trim();
    const pipeIdx = rawInner.indexOf("|");
    const target = (pipeIdx >= 0 ? rawInner.slice(0, pipeIdx) : rawInner).trim();
    const rawAlt = pipeIdx >= 0 ? rawInner.slice(pipeIdx + 1).trim() : "";

    if (!IMAGE_EXT_RE.test(target)) {
      continue;
    }

    if (match.index > lastIndex) {
      out.push({ type: "text", value: value.slice(lastIndex, match.index) });
    }

    const base = path.posix.basename(target.replace(/\\/g, "/"));
    // Obsidian supports `![[img.png|600]]` width hints; treat pure digits/WxH as default alt
    const alt =
      rawAlt && !/^\d+(?:x\d+)?$/i.test(rawAlt)
        ? rawAlt
        : base.replace(/\.[^.]+$/, "");

    out.push({
      type: "image",
      url: resolveImageUrl(target),
      title: null,
      alt,
    });

    lastIndex = match.index + match[0].length;
  }

  if (out.length === 0) return null;
  if (lastIndex < value.length) {
    out.push({ type: "text", value: value.slice(lastIndex) });
  }
  return out;
}

function transformNode(node) {
  if (!node || typeof node !== "object") return;
  if (node.type === "code" || node.type === "inlineCode") return;

  if (node.type === "image" && typeof node.url === "string") {
    const relMatch = RESOURCE_IMAGE_RE.exec(node.url.trim());
    if (relMatch) {
      node.url = resolveImageUrl(relMatch[1]);
    }
    return;
  }

  if (!Array.isArray(node.children)) return;

  const nextChildren = [];
  for (const child of node.children) {
    if (child.type === "text" && typeof child.value === "string" && child.value.includes("![[")) {
      const replaced = splitWikiImageText(child.value);
      if (replaced) {
        nextChildren.push(...replaced);
        continue;
      }
    }
    transformNode(child);
    nextChildren.push(child);
  }
  node.children = nextChildren;
}

/**
 * Remark plugin that supports Obsidian image embeds (`![[image.png]]`,
 * `![[resource/image/foo.png|caption]]`) and relative `resource/image/`
 * Markdown image paths so articles synced directly from Obsidian render
 * identically with or without upstream link conversion.
 */
export function remarkObsidian() {
  return tree => {
    transformNode(tree);
  };
}
