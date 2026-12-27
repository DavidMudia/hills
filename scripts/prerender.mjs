import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToString } from "react-dom/server";
import { Resvg } from "@resvg/resvg-js";
import { createServer } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const vite = await createServer({
  configFile: path.join(root, "vite.config.ts"),
  mode: "production",
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

const escapeHtml = (value) =>
  value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

try {
  const [{ default: App }, { company, normalizeSiteUrl }] = await Promise.all([
    vite.ssrLoadModule("/src/App.tsx"),
    vite.ssrLoadModule("/src/config/company.ts"),
  ]);
  const siteUrl = company.websiteUrl;
  if (company.rawSiteUrl && !normalizeSiteUrl(company.rawSiteUrl)) {
    throw new Error("VITE_SITE_URL must be an HTTPS origin without a path, query, or fragment.");
  }
  const preventIndexing =
    process.env.VERCEL_ENV === "preview" ||
    (process.env.VERCEL_ENV === "production" && !siteUrl);

  const markup = renderToString(
    React.createElement(React.StrictMode, null, React.createElement(App)),
  );
  const indexPath = path.join(dist, "index.html");
  let html = await readFile(indexPath, "utf8");
  const rootMarkup = `<div id="root">${markup}</div>`;
  if (!html.includes('<div id="root"></div>')) {
    throw new Error("Could not find the empty React root in the generated index.html.");
  }
  html = html.replace('<div id="root"></div>', rootMarkup);

  const pageTitle = `${company.name} | Engineering Procurement & Industrial Supply`;
  const titleMarkup = `<title>${escapeHtml(pageTitle)}</title>`;
  html = html.replace(/<title>[\s\S]*?<\/title>/, titleMarkup);
  const description = escapeHtml(company.description);
  html = html.replace(
    /(<meta\s+name="description"\s+content=")[^"]*("\s*\/>)/,
    `$1${description}$2`,
  );
  html = html.replace(
    /(<meta\s+property="og:site_name"\s+content=")[^"]*("\s*\/>)/,
    `$1${escapeHtml(company.name)}$2`,
  );
  if (preventIndexing) {
    html = html.replace(
      /(<meta\s+name="robots"\s+content=")[^"]*("\s*\/>)/,
      "$1noindex, nofollow$2",
    );
  }
  for (const selector of ['property="og:title"', 'name="twitter:title"']) {
    const expression = new RegExp(`(<meta\\s+${selector}\\s+content=")[^"]*("\\s*\\/>)`);
    html = html.replace(expression, `$1${escapeHtml(pageTitle)}$2`);
  }
  for (const selector of ['property="og:description"', 'name="twitter:description"']) {
    const expression = new RegExp(`(<meta\\s+${selector}\\s+content=")[^"]*("\\s*\\/>)`);
    html = html.replace(expression, `$1${description}$2`);
  }

  const seoTags = [];
  if (siteUrl) {
    const imageUrl = `${siteUrl}/og-image.png`;
    seoTags.push(`<link rel="canonical" href="${escapeHtml(`${siteUrl}/`)}" />`);
    seoTags.push(`<meta property="og:url" content="${escapeHtml(`${siteUrl}/`)}" />`);
    seoTags.push(`<meta property="og:image" content="${escapeHtml(imageUrl)}" />`);
    seoTags.push('<meta property="og:image:type" content="image/png" />');
    seoTags.push('<meta property="og:image:width" content="1200" />');
    seoTags.push('<meta property="og:image:height" content="630" />');
    seoTags.push('<meta property="og:image:alt" content="HILLS Trading and Co. — engineering procurement and industrial supply" />');
    seoTags.push(`<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`);
  }

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    ...(siteUrl ? { url: siteUrl } : {}),
    ...(company.email ? { email: company.email } : {}),
    ...(company.phone ? { telephone: company.phone } : {}),
    ...(company.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: company.address,
          },
        }
      : {}),
    ...(company.socialLinks.length
      ? { sameAs: company.socialLinks.map((social) => social.href) }
      : {}),
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: company.name,
    description: company.description,
    ...(siteUrl ? { url: siteUrl } : {}),
    publisher: { "@type": "Organization", name: company.name },
  };
  const structuredData = JSON.stringify([organization, website]).replaceAll("<", "\\u003c");
  seoTags.push(`<script type="application/ld+json">${structuredData}</script>`);
  html = html.replace('<meta name="seo-build-slot" />', seoTags.join("\n    "));
  await writeFile(indexPath, html);

  const [svg, logo] = await Promise.all([
    readFile(path.join(root, "scripts", "brand-card.svg"), "utf8"),
    readFile(path.join(root, "public", "images", "company-logo.svg")),
  ]);
  const logoPng = new Resvg(logo, { fitTo: { mode: "width", value: 900 } }).render().asPng();
  const socialCard = svg.replace(
    "HILLS_LOGO_DATA_URI",
    `data:image/png;base64,${logoPng.toString("base64")}`,
  );
  if (socialCard === svg) throw new Error("Could not place the company logo on the social card.");
  const socialImage = new Resvg(Buffer.from(socialCard), {
    fitTo: { mode: "width", value: 1200 },
  }).render().asPng();
  await writeFile(path.join(dist, "og-image.png"), socialImage);

  const robots = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    ...(siteUrl && process.env.VERCEL_ENV !== "preview"
      ? [`Sitemap: ${siteUrl}/sitemap.xml`]
      : []),
  ];
  await writeFile(path.join(dist, "robots.txt"), `${robots.join("\n")}\n`);

  if (siteUrl && process.env.VERCEL_ENV !== "preview") {
    const today = new Date().toISOString().slice(0, 10);
    const sitemap = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      `  <url><loc>${siteUrl}/</loc><lastmod>${today}</lastmod></url>`,
      "</urlset>",
      "",
    ].join("\n");
    await writeFile(path.join(dist, "sitemap.xml"), sitemap);
  }

  console.log(
    siteUrl
      ? `Pre-rendered page and generated SEO assets for ${siteUrl}.`
      : "Pre-rendered page and generated SEO assets. Set VITE_SITE_URL to emit canonical URLs and a sitemap.",
  );
} finally {
  await vite.close();
}
