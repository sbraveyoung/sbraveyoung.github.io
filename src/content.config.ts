import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import config from "@/config";

export const BLOG_PATH = "src/content/post";

function parseGobogDate(val: unknown): Date | undefined {
  if (val instanceof Date) {
    return Number.isNaN(val.getTime()) ? undefined : val;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return undefined;
    // Interpret naive gobog timestamps ("YYYY-MM-DD HH:mm:ss") in Asia/Shanghai (+08:00)
    const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(trimmed)
      ? `${trimmed.replace(" ", "T")}+08:00`
      : trimmed;
    const date = new Date(normalized);
    return Number.isNaN(date.getTime()) ? undefined : date;
  }
  return undefined;
}

const requiredDateSchema = z
  .union([z.date(), z.string()])
  .transform((val, ctx) => {
    const parsed = parseGobogDate(val);
    if (!parsed) {
      ctx.addIssue({
        code: "custom",
        message: `Invalid date value: ${String(val)}`,
      });
      return z.NEVER;
    }
    return parsed;
  });

const optionalDateSchema = z
  .union([z.date(), z.string(), z.null()])
  .optional()
  .transform(val => parseGobogDate(val) ?? null);

const flexibleTagsSchema = z.preprocess(val => {
  if (val == null || val === "") return [];
  if (Array.isArray(val)) return val.map(v => String(v).trim()).filter(Boolean);
  if (typeof val === "string") {
    return val
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);
  }
  return [];
}, z.array(z.string()));

const gobogBaseFields = {
  title: z.string(),
  author: z
    .string()
    .nullable()
    .optional()
    .transform(v => v?.trim() || config.site.author),
  id: z
    .union([z.string(), z.number()])
    .nullable()
    .optional()
    .transform(v => (v == null ? "" : String(v))),
  url: z
    .string()
    .nullable()
    .optional()
    .transform(v => v?.trim() ?? ""),
  create_time: requiredDateSchema,
  updated_time: optionalDateSchema,
  description: z
    .string()
    .nullable()
    .optional()
    .transform(v => v?.trim() ?? ""),
  category: z
    .string()
    .nullable()
    .optional()
    .transform(v => v?.trim() ?? ""),
  tags: flexibleTagsSchema,
  draft: z.boolean().optional().default(false),
  publish: z.boolean().optional().default(true),
  hidden: z.boolean().optional().default(false),
  private: z.boolean().optional().default(false),
  pin: z.boolean().optional().default(false),
  ai: z
    .union([z.boolean(), z.string(), z.null()])
    .optional()
    .transform(v => (v == null ? false : v)),
  cover: z
    .string()
    .nullable()
    .optional()
    .transform(v => v?.trim() ?? ""),
  order: z.number().nullable().optional().default(null),
  group: z
    .string()
    .nullable()
    .optional()
    .transform(v => v?.trim() ?? ""),
};

const posts = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: `./${BLOG_PATH}` }),
  schema: ({ image }) =>
    z.preprocess(
      raw => {
        if (!raw || typeof raw !== "object") return raw;
        const obj = { ...(raw as Record<string, unknown>) };
        if (obj.create_time == null && (obj.date != null || obj.pubDatetime != null)) {
          obj.create_time = obj.date ?? obj.pubDatetime;
        }
        return obj;
      },
      z.object({
        ...gobogBaseFields,
        featured: z.boolean().optional(),
        ogImage: image().or(z.string()).optional(),
        canonicalURL: z.string().optional(),
        hideEditPost: z.boolean().optional(),
        hideToc: z.boolean().optional(),
        timezone: z
          .string()
          .optional()
          .transform(tz => tz || undefined),
      })
    ),
});

const timelineItemSchema = z.object({
  period: z.string(),
  title: z.string(),
  summary: z.string().optional().default(""),
  tag: z.string().optional().default(""),
});

const pages = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/pages" }),
  schema: z.object({
    ...gobogBaseFields,
    create_time: optionalDateSchema,
    ogImage: z.string().optional(),
    canonicalURL: z.string().optional(),
    timeline: z.array(timelineItemSchema).optional().default([]),
  }),
});

export const collections = { posts, pages };
