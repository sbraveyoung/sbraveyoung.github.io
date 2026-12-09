import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, envField, svgoOptimizer } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { rehypeHeadingIds, unified } from "@astrojs/markdown-remark";
import rehypeCallouts from "rehype-callouts";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";
import { transformerFileName } from "./src/utils/transformers/fileName";
import { remarkObsidian } from "./src/utils/remarkObsidian";
import { rehypeTableWrapper } from "./src/utils/rehypeTableWrapper";
import {
  inlineTocDeprecation,
  rehypeInlineToc,
} from "./src/utils/rehypeInlineToc";
import {
  loadLocalPostRedirects,
  buildCloudflareRedirectsFile,
} from "./src/utils/localSiteSource";
import config from "./astro-paper.config";

const postRedirects = loadLocalPostRedirects();

function emitCloudflareRedirects() {
  return {
    name: "emit-cloudflare-redirects",
    hooks: {
      "astro:build:done"({ dir }: { dir: URL }) {
        const content = buildCloudflareRedirectsFile(postRedirects);
        if (content) {
          const outDir = fileURLToPath(dir);
          fs.writeFileSync(path.join(outDir, "_redirects"), content, "utf8");
        }
      },
    },
  };
}

export default defineConfig({
  site: config.site.url,
  redirects: postRedirects,
  integrations: [
    mdx(),
    sitemap({
      filter: page =>
        config.features?.showArchives !== false || !/\/archives\/?$/.test(page),
    }),
    inlineTocDeprecation(),
    emitCloudflareRedirects(),
  ],
  i18n: {
    locales: ["zh-CN"],
    defaultLocale: "zh-CN",
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkObsidian, remarkMath],
      rehypePlugins: [
        rehypeHeadingIds,
        rehypeInlineToc,
        rehypeCallouts,
        [rehypeKatex, { strict: false, throwOnError: false }],
        rehypeTableWrapper,
      ],
    }),
    shikiConfig: {
      themes: { light: "min-light", dark: "night-owl" },
      defaultColor: false,
      wrap: false,
      langAlias: {
        C: "c",
        "C++": "cpp",
        mysql: "sql",
        TOML: "toml",
        XML: "xml",
        YAML: "yaml",
      },
      transformers: [
        transformerFileName({ style: "v2", hideDot: false }),
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerNotationDiff({ matchAlgorithm: "v3" }),
      ],
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  env: {
    schema: {
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
    },
  },
  experimental: {
    svgOptimizer: svgoOptimizer(),
  },
});
