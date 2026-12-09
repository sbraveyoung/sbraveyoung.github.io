import test from "node:test";
import assert from "node:assert/strict";
import { handleRequest } from "../src/index.mjs";

const ENV = {
  PUBLIC_ORIGIN: "https://sbrave.cn",
  PRIMARY_ORIGIN: "https://sbraveyoung-blog.pages.dev",
  BACKUP_ORIGIN: "https://sbraveyoung.github.io",
  OPENSTAGE_PRIMARY_ORIGIN: "",
  GITHUB_SUBSITE_PREFIXES: "/openstage",
  PRIMARY_TIMEOUT_MS: "500",
};

test("serves primary Cloudflare Pages when healthy", async () => {
  const seen = [];
  const fakeFetch = async req => {
    seen.push(req.url);
    return new Response("hello primary", { status: 200 });
  };
  const res = await handleRequest(
    new Request("https://sbrave.cn/post/f36e7355/"),
    ENV,
    fakeFetch
  );
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("X-Blog-Origin"), "cloudflare-pages");
  assert.equal(await res.text(), "hello primary");
  assert.deepEqual(seen, ["https://sbraveyoung-blog.pages.dev/post/f36e7355/"]);
});

test("preserves legitimate 404 from primary without failing over", async () => {
  const seen = [];
  const fakeFetch = async req => {
    seen.push(req.url);
    return new Response("Not Found", { status: 404 });
  };
  const res = await handleRequest(
    new Request("https://sbrave.cn/non-existent"),
    ENV,
    fakeFetch
  );
  assert.equal(res.status, 404);
  assert.equal(res.headers.get("X-Blog-Origin"), "cloudflare-pages");
  assert.equal(seen.length, 1);
});

test("fails over to GitHub Pages when primary returns 502", async () => {
  const seen = [];
  const fakeFetch = async req => {
    seen.push(req.url);
    if (req.url.startsWith(ENV.PRIMARY_ORIGIN)) {
      return new Response("Bad Gateway", { status: 502 });
    }
    return new Response("hello backup", { status: 200 });
  };
  const res = await handleRequest(
    new Request("https://sbrave.cn/post/offer/101/"),
    ENV,
    fakeFetch
  );
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("X-Blog-Origin"), "github-pages-failover");
  assert.equal(await res.text(), "hello backup");
  assert.deepEqual(seen, [
    "https://sbraveyoung-blog.pages.dev/post/offer/101/",
    "https://sbraveyoung.github.io/post/offer/101/",
  ]);
});

test("fails over to GitHub Pages when primary throws network error", async () => {
  const fakeFetch = async req => {
    if (req.url.startsWith(ENV.PRIMARY_ORIGIN)) {
      throw new Error("ECONNRESET");
    }
    return new Response("backup ok", { status: 200 });
  };
  const res = await handleRequest(
    new Request("https://sbrave.cn/"),
    ENV,
    fakeFetch
  );
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("X-Blog-Origin"), "github-pages-failover");
});

test("proxies /openstage to GitHub Pages directly when OPENSTAGE_PRIMARY_ORIGIN is unset", async () => {
  const seen = [];
  const fakeFetch = async req => {
    seen.push(req.url);
    return new Response("subsite ok", { status: 200 });
  };
  const res = await handleRequest(
    new Request("https://sbrave.cn/openstage/docs.html"),
    ENV,
    fakeFetch
  );
  assert.equal(res.headers.get("X-Blog-Origin"), "github-pages-subsite");
  assert.deepEqual(seen, ["https://sbraveyoung.github.io/openstage/docs.html"]);
});

test("serves /openstage from Cloudflare Pages primary and fails over to GitHub Pages on 502", async () => {
  const envWithOpenstage = {
    ...ENV,
    OPENSTAGE_PRIMARY_ORIGIN: "https://sbraveyoung-openstage.pages.dev",
  };

  const okRes = await handleRequest(
    new Request("https://sbrave.cn/openstage/"),
    envWithOpenstage,
    async req => {
      assert.equal(req.url, "https://sbraveyoung-openstage.pages.dev/openstage/");
      return new Response("openstage primary", { status: 200 });
    }
  );
  assert.equal(okRes.headers.get("X-Blog-Origin"), "cloudflare-pages-openstage");

  const seen = [];
  const failRes = await handleRequest(
    new Request("https://sbrave.cn/openstage/docs.html"),
    envWithOpenstage,
    async req => {
      seen.push(req.url);
      if (req.url.startsWith(envWithOpenstage.OPENSTAGE_PRIMARY_ORIGIN)) {
        return new Response("Bad Gateway", { status: 502 });
      }
      return new Response("openstage backup", { status: 200 });
    }
  );
  assert.equal(failRes.status, 200);
  assert.equal(failRes.headers.get("X-Blog-Origin"), "github-pages-openstage-failover");
  assert.deepEqual(seen, [
    "https://sbraveyoung-openstage.pages.dev/openstage/docs.html",
    "https://sbraveyoung.github.io/openstage/docs.html",
  ]);
});

test("redirects www.sbrave.cn to https://sbrave.cn with 301", async () => {
  const res = await handleRequest(
    new Request("https://www.sbrave.cn/about?ref=nav"),
    ENV,
    async () => {
      throw new Error("should not call fetch");
    }
  );
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), "https://sbrave.cn/about?ref=nav");
});

test("rewrites origin Location redirect header back to https://sbrave.cn", async () => {
  const fakeFetch = async () =>
    new Response(null, {
      status: 301,
      headers: {
        Location: "https://sbraveyoung-blog.pages.dev/post/f36e7355/",
      },
    });
  const res = await handleRequest(
    new Request("https://sbrave.cn/post/f36e7355"),
    ENV,
    fakeFetch
  );
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), "https://sbrave.cn/post/f36e7355/");
});

test("routes healthy primary requests through env.PRIMARY_BLOG Service Binding without global fetch", async () => {
  const serviceSeen = [];
  const envWithBinding = {
    ...ENV,
    PRIMARY_ORIGIN: "https://sbraveyoung-blog.sbraveyoung.workers.dev",
    PRIMARY_BLOG: {
      async fetch(req) {
        serviceSeen.push(req.url);
        return new Response("hello service binding", { status: 200 });
      },
    },
  };
  const res = await handleRequest(
    new Request("https://sbrave.cn/post/f36e7355/"),
    envWithBinding,
    async () => {
      throw new Error("global fetch should not be called when Service Binding succeeds");
    }
  );
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("X-Blog-Origin"), "cloudflare-pages");
  assert.equal(await res.text(), "hello service binding");
  assert.deepEqual(serviceSeen, [
    "https://sbraveyoung-blog.sbraveyoung.workers.dev/post/f36e7355/",
  ]);
});

test("fails over to GitHub Pages when env.PRIMARY_BLOG Service Binding returns 502 or throws", async () => {
  const backupSeen = [];
  const fakeBackupFetch = async req => {
    backupSeen.push(req.url);
    return new Response("backup via github pages", { status: 200 });
  };

  const res502 = await handleRequest(
    new Request("https://sbrave.cn/about/"),
    {
      ...ENV,
      PRIMARY_ORIGIN: "https://sbraveyoung-blog.sbraveyoung.workers.dev",
      PRIMARY_BLOG: {
        async fetch() {
          return new Response("Bad Gateway", { status: 502 });
        },
      },
    },
    fakeBackupFetch
  );
  assert.equal(res502.status, 200);
  assert.equal(res502.headers.get("X-Blog-Origin"), "github-pages-failover");
  assert.equal(await res502.text(), "backup via github pages");

  const resThrow = await handleRequest(
    new Request("https://sbrave.cn/posts/"),
    {
      ...ENV,
      PRIMARY_ORIGIN: "https://sbraveyoung-blog.sbraveyoung.workers.dev",
      PRIMARY_BLOG: {
        async fetch() {
          throw new Error("Worker internal failure");
        },
      },
    },
    fakeBackupFetch
  );
  assert.equal(resThrow.status, 200);
  assert.equal(resThrow.headers.get("X-Blog-Origin"), "github-pages-failover");
  assert.deepEqual(backupSeen, [
    "https://sbraveyoung.github.io/about/",
    "https://sbraveyoung.github.io/posts/",
  ]);
});
