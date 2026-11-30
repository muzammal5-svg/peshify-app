import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { origin } = JSON.parse(await fs.readFile(path.join(root, "lib/siteConfig.json"), "utf8"));
const sitemapFile = path.join(root, "public/sitemap.xml");
const sitemap = await fs.readFile(sitemapFile, "utf8");
const enabled = process.env.NEXT_PUBLIC_QG_MARKETING_ENABLED === "true";
const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^<]+<\/loc>/g)]
  .map(([loc]) => new URL(loc.replace(/<\/?loc>/g, "")).pathname)
  .filter((pathname) => !["/terms/", "/privacy/", "/refund-policy/"].includes(pathname))
  .filter((pathname) => pathname !== "/features/qanoon-guide/");
if (enabled) paths.push("/features/qanoon-guide/");

const entry = (pathname) => `  <url>\n    <loc>${origin}${pathname}</loc>\n    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>\n    <changefreq>${pathname === "/" || pathname === "/blog/" ? "daily" : "weekly"}</changefreq>\n    <priority>${pathname === "/" ? "1.0" : pathname === "/features/" ? "0.9" : "0.7"}</priority>\n  </url>`;
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(paths)].map(entry).join("\n")}\n</urlset>\n`;
await fs.writeFile(sitemapFile, xml, "utf8");

const privatePaths = [
  "/dashboard/", "/admin/", "/cases/", "/clients/", "/cause-list/", "/reminders/",
  "/settings/", "/notifications/", "/documents/", "/profile/", "/billing/", "/hearings/",
  "/case-laws/", "/important-forms/", "/more/", "/help/", "/design-system/", "/api/",
  "/auth/", "/register/", "/splash/", "/welcome/", "/qanoon-guide/",
];
const robots = [
  "# DiaryLex robots policy",
  "User-agent: *",
  "Allow: /",
  ...privatePaths.map((pathname) => `Disallow: ${pathname}`),
  "",
  `Sitemap: ${origin}/sitemap.xml`,
  "",
].join("\n");
await fs.writeFile(path.join(root, "public/robots.txt"), robots, "utf8");
console.log(`SEO assets generated; Qanoon Guide marketing URL ${enabled ? "included" : "omitted"}.`);
