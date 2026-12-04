import { createFileRoute } from "@tanstack/react-router";
import { areas } from "../lib/areas";
import { SITE } from "../lib/site";
import { articles } from "../lib/articles";

// Generate this response at request time so the deployed sitemap always reflects
// the current article and area collections.
const staticPaths = [
  "/",
  "/30jun/",
  "/10oframadan/",
  "/areas/",
  "/ahmed-abou-mousalem-winch/",
];

const xmlEscape = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        const paths = [
          ...staticPaths,
          ...areas.filter((area) => typeof area.slug === "string" && area.slug.trim()).map((area) => `/area/${area.slug}/`),
          "/articles/",
          "/gallery/",
          "/fleet/",
          "/videos/",
          ...["rescue-service-august-2026", "rescue-service-september-2026"].map((slug) => `/videos/${slug}/`),
          // Single-photo gallery pages and list pages 2+ are noindex, so they stay out of the sitemap.
          ...articles.filter((article) => typeof article.slug === "string" && article.slug.trim()).map((article) => `/articles/${article.slug}/`),
        ];

        // Avoid duplicate entries while preserving the original ordering.
        const uniquePaths = [...new Set(paths)].filter(
          (path): path is string =>
            typeof path === "string" &&
            path.startsWith("/") &&
            !path.includes("undefined") &&
            !path.includes("null"),
        );
        const urls = uniquePaths
          .map((path) => {
            const loc = xmlEscape(new URL(path, SITE.domain).toString());
            return `  <url><loc>${loc}</loc></url>`;
          })
          .join("\n");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            // Do not let browser/CDN caches keep an old URL list after deploy.
            "Cache-Control": "no-store, max-age=0",
          },
        });
      },
    },
  },
});
