import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const html = await readFile(path.join(dist, "index.html"), "utf8");
const robots = await readFile(path.join(dist, "robots.txt"), "utf8");
const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
const description = html.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1];
const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1];
const robotsDirective = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/)?.[1];
const headingTags = [...html.matchAll(/<h([1-6])\b/g)].map((match) => Number(match[1]));
const structuredDataMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
const socialImage = path.join(dist, "og-image.png");

assert.ok(title, "page title must be present in the initial HTML");
assert.ok(description && description.length >= 50, "descriptive meta description must be present");
assert.ok(html.includes('<div id="root"><'), "React content must be pre-rendered into the initial HTML");
assert.equal(headingTags.filter((level) => level === 1).length, 1, "page must have exactly one H1");
assert.ok(html.includes("Powering industry through"), "hero content must be available without client-side rendering");
assert.ok(
  html.includes('src="/images/company-logo.svg"'),
  "the supplied company logo must be included in the pre-rendered page",
);
assert.ok(!html.includes("seo-build-slot"), "SEO build marker must be removed");
assert.ok(robots.includes("User-agent: *") && robots.includes("Allow: /"), "robots.txt must allow page crawling");
assert.ok(robots.includes("Disallow: /api/"), "robots.txt must exclude the API endpoint");
assert.ok(
  structuredDataMatches.length === 1,
  "Organization and WebSite structured data must be present in the initial HTML",
);

const structuredData = JSON.parse(structuredDataMatches[0][1]);
assert.ok(structuredData.some((entry) => entry["@type"] === "Organization"));
assert.ok(structuredData.some((entry) => entry["@type"] === "WebSite"));

const imageTags = [...html.matchAll(/<img\b([^>]*)>/g)].map((match) => match[1]);
assert.ok(imageTags.length > 0, "pre-rendered page should include its imagery");
for (const imageTag of imageTags) {
  assert.match(imageTag, /\balt="[^"]*"/, "every image must have alternative text or be explicitly decorative");
  const src = imageTag.match(/\bsrc="([^"]+)"/)?.[1];
  assert.ok(src?.startsWith("/images/"), "production photographs must be local assets");
  await access(path.join(dist, src.slice(1)));
}

const png = await readFile(socialImage);
assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);

const sitemapPath = path.join(dist, "sitemap.xml");
let sitemapExists = true;
try {
  await access(sitemapPath);
} catch {
  sitemapExists = false;
}

if (canonical) {
  const canonicalUrl = new URL(canonical);
  assert.equal(canonicalUrl.protocol, "https:");
  assert.ok(!["localhost", "127.0.0.1"].includes(canonicalUrl.hostname));
  assert.ok(html.includes(`<meta property="og:url" content="${canonical}"`));
  assert.ok(html.includes(`<meta property="og:image" content="${canonicalUrl.origin}/og-image.png"`));
  assert.ok(await access(socialImage).then(() => true));

  if (robotsDirective?.includes("noindex")) {
    assert.equal(sitemapExists, false, "noindex deployments must not publish a sitemap");
    assert.ok(!robots.includes("Sitemap:"), "noindex deployments must not advertise a sitemap");
  } else {
    assert.ok(sitemapExists, "indexed domain builds must emit a sitemap");
    assert.ok(robots.includes(`Sitemap: ${canonicalUrl.origin}/sitemap.xml`));
    const sitemap = await readFile(sitemapPath, "utf8");
    assert.ok(sitemap.includes(`<loc>${canonicalUrl.origin}/</loc>`));
    assert.ok(!sitemap.includes("localhost"));
  }
} else {
  assert.ok(!sitemapExists, "a sitemap must not be generated before the public domain is configured");
  assert.ok(!robots.includes("Sitemap:"), "robots.txt must not advertise an unknown sitemap URL");
  assert.ok(!html.includes("property=\"og:image\""), "absolute social image URLs require a public domain");
  if (process.env.VERCEL_ENV === "production") {
    assert.ok(robotsDirective?.includes("noindex"), "production without a domain must not be indexed");
  }
}
if (process.env.VERCEL_ENV === "preview") {
  assert.ok(robotsDirective?.includes("noindex"), "Vercel preview deployments must not be indexed");
}

console.log("Production HTML, metadata, structured data, image assets, robots.txt, and sitemap checks passed.");
