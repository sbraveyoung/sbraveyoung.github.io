import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  parseSimpleFrontmatter,
  loadLocalSiteData,
  loadLocalPostRedirects,
  buildCloudflareRedirectsFile,
} from "../src/utils/localSiteSource.js";

test("loadLocalSiteData reads site metadata, socials, projects, and series from src/content/pages/site.md", () => {
  const data = loadLocalSiteData();
  assert.equal(data.site.title, "sbraveyoung · 字里行间");
  assert.equal(data.site.subtitle, "阅读 · 思考 · 实践");
  assert.equal(data.site.author, "sbraveyoung");
  assert.equal(data.projects.length, 2);
  assert.equal(data.projects[0].name, "轻舟 · Qingzhou");
  assert.equal(data.projects[0].postUrl, "/post/qingzhou/");
  assert.equal(data.projects[1].name, "OpenStage");
  assert.equal(data.projects[1].postUrl, "/post/openstage/");
  assert.ok(
    data.series.some(
      s => s.name === "具体技术（AI时代大可不必去看了）" && s.priority === 90
    )
  );
  assert.ok(data.socials.some(s => s.name === "github"));
});

test("loadLocalPostRedirects extracts aliases from published posts and skips unpublished drafts", () => {
  const redirects = loadLocalPostRedirects();
  assert.equal(redirects["/post/blog-evolve-2"], "/post/77a668/");
  assert.equal(redirects["/post/blog-evolve-3"], "/post/77a668/");

  const cfFile = buildCloudflareRedirectsFile(redirects);
  assert.ok(cfFile.includes("/post/blog-evolve-2 /post/77a668/ 301"));
  assert.ok(cfFile.includes("/post/blog-evolve-2/ /post/77a668/ 301"));

  // Verify unpublished post aliases are ignored
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "blog-alias-test-"));
  try {
    const postDir = path.join(tmpDir, "src/content/post");
    fs.mkdirSync(postDir, { recursive: true });
    fs.writeFileSync(
      path.join(postDir, "draft.md"),
      "---\ntitle: Draft\nurl: /post/secret\naliases:\n  - /post/old-secret\npublish: false\n---\n"
    );
    const tmpRedirects = loadLocalPostRedirects(tmpDir);
    assert.deepEqual(tmpRedirects, {});
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("parseSimpleFrontmatter preserves colons inside quoted strings and inline arrays", () => {
  const fm = parseSimpleFrontmatter(
    '---\ntitle: "A: B"\nurl: /post/test\naliases: ["/old-1", "/old-2"]\n---\nbody'
  );
  assert.equal(fm.title, "A: B");
  assert.deepEqual(fm.aliases, ["/old-1", "/old-2"]);
});
