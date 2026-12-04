import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Old WordPress-era pages that were thin copies of the homepage or article list.
// Keys and values are decoded paths with a trailing slash.
const LEGACY_REDIRECTS: Record<string, string> = {
  "/ونش-انقاذ/": "/",
  "/ونش-إنقاذ-الإسماعيلية-24-ساعة-ونش-العما/": "/",
  "/ونش-إنقاذ-الإسماعيلية-رقم-1-في-اسماعيلي/": "/",
  "/اقرب-ونش-انقاذ-من-موقعى/": "/articles/share-location-for-tow/",
  "/category/uncategorized/": "/articles/",
};

/**
 * Permanent (301) redirects, answered before the app runs:
 * - legacy URLs to the page that replaced them;
 * - page URLs without a trailing slash to the slashed form the router uses
 *   (the router itself would answer 307, which search engines treat as temporary).
 */
function permanentRedirect(request: Request): Response | undefined {
  if (request.method !== "GET" && request.method !== "HEAD") return undefined;
  const url = new URL(request.url);
  let path: string;
  try {
    path = decodeURIComponent(url.pathname);
  } catch {
    return undefined;
  }
  const legacyTarget = LEGACY_REDIRECTS[path.endsWith("/") ? path : path + "/"];
  let location: string | undefined;
  if (legacyTarget) location = legacyTarget;
  else if (!path.endsWith("/") && !path.startsWith("/_") && !/\.[a-z0-9]+$/i.test(path)) location = url.pathname + "/";
  if (!location) return undefined;
  // Relative Location: the app sits behind a proxy, so request.url's host may be internal.
  location += url.search;
  return new Response(null, { status: 301, headers: { location } });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const redirect = permanentRedirect(request);
    if (redirect) return redirect;
    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
