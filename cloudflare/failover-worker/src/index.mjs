const DEFAULT_CONFIG = {
  PUBLIC_ORIGIN: "https://sbrave.cn",
  PRIMARY_ORIGIN: "https://sbraveyoung-blog.pages.dev",
  BACKUP_ORIGIN: "https://sbraveyoung.github.io",
  GITHUB_SUBSITE_PREFIXES: "/openstage,/uptime",
  PRIMARY_TIMEOUT_MS: "4000",
};

function stripTrailingSlash(origin) {
  return String(origin || "").trim().replace(/\/+$/, "");
}

function parsePrefixes(raw) {
  return String(raw || "")
    .split(",")
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => (p.startsWith("/") ? p : `/${p}`).replace(/\/+$/, ""));
}

function matchesPrefix(pathname, prefixes) {
  return prefixes.some(
    prefix => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function buildProxyRequest(originalRequest, targetOrigin) {
  const incomingUrl = new URL(originalRequest.url);
  const targetUrl = new URL(
    incomingUrl.pathname + incomingUrl.search,
    targetOrigin
  );
  const headers = new Headers(originalRequest.headers);
  headers.delete("host");
  headers.set("x-forwarded-host", incomingUrl.host);
  headers.set("x-forwarded-proto", incomingUrl.protocol.replace(":", ""));

  const method = originalRequest.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";
  return new Request(targetUrl.toString(), {
    method,
    headers,
    body: hasBody ? originalRequest.body : undefined,
    redirect: "manual",
  });
}

function rewriteResponse(resp, originLabel, envConfig) {
  const headers = new Headers(resp.headers);
  headers.set("X-Blog-Origin", originLabel);

  const location = headers.get("location");
  if (location) {
    const publicOrigin = stripTrailingSlash(envConfig.PUBLIC_ORIGIN);
    const primaryOrigin = stripTrailingSlash(envConfig.PRIMARY_ORIGIN);
    const backupOrigin = stripTrailingSlash(envConfig.BACKUP_ORIGIN);
    if (location.startsWith(primaryOrigin)) {
      headers.set("location", publicOrigin + location.slice(primaryOrigin.length));
    } else if (location.startsWith(backupOrigin)) {
      headers.set("location", publicOrigin + location.slice(backupOrigin.length));
    }
  }

  return new Response(resp.body, {
    status: resp.status,
    statusText: resp.statusText,
    headers,
  });
}

async function fetchWithTimeout(fetchImpl, req, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(req, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function handleRequest(request, env = {}, fetchImpl = fetch) {
  const cfg = { ...DEFAULT_CONFIG, ...env };
  const publicOrigin = stripTrailingSlash(cfg.PUBLIC_ORIGIN);
  const primaryOrigin = stripTrailingSlash(cfg.PRIMARY_ORIGIN);
  const backupOrigin = stripTrailingSlash(cfg.BACKUP_ORIGIN);
  const subsitePrefixes = parsePrefixes(cfg.GITHUB_SUBSITE_PREFIXES);
  const timeoutMs = Math.max(500, Number(cfg.PRIMARY_TIMEOUT_MS) || 4000);

  const incomingUrl = new URL(request.url);
  const publicHost = new URL(publicOrigin).hostname.toLowerCase();

  // 1. Redirect www.<apex> -> <apex>
  if (incomingUrl.hostname.toLowerCase() === `www.${publicHost}`) {
    const redirectTarget = `${publicOrigin}${incomingUrl.pathname}${incomingUrl.search}`;
    return new Response(null, {
      status: 301,
      headers: {
        Location: redirectTarget,
        "Cache-Control": "public, max-age=3600",
        "X-Blog-Origin": "canonical-redirect",
      },
    });
  }

  // 2. Proxy GitHub Pages project sub-sites (/openstage/*, /uptime/*) directly
  if (matchesPrefix(incomingUrl.pathname, subsitePrefixes)) {
    const subsiteReq = buildProxyRequest(request, backupOrigin);
    const subsiteResp = await fetchImpl(subsiteReq);
    return rewriteResponse(subsiteResp, "github-pages-subsite", cfg);
  }

  // 3. Try Primary (Cloudflare Pages); automatically fail over to Backup (GitHub Pages) on 5xx / timeout / network error
  try {
    const primaryReq = buildProxyRequest(request, primaryOrigin);
    const primaryResp = await fetchWithTimeout(fetchImpl, primaryReq, timeoutMs);
    if (primaryResp.status < 500) {
      return rewriteResponse(primaryResp, "cloudflare-pages", cfg);
    }
  } catch {
    // Primary unreachable or timed out; fall through to GitHub Pages backup
  }

  const backupReq = buildProxyRequest(request, backupOrigin);
  const backupResp = await fetchImpl(backupReq);
  return rewriteResponse(backupResp, "github-pages-failover", cfg);
}

export default {
  async fetch(request, env) {
    return handleRequest(request, env, fetch);
  },
};
