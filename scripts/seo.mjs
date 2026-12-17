// Runs after `vite build`: writes real HTML for every page, plus sitemap.xml and robots.txt.
import { createServer } from "vite";
import fs from "node:fs";

const SITE = "https://www.mcd-webs.com";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const business = {
  "@context": "https://schema.org", "@type": "ProfessionalService", name: "MCD Webs", url: SITE + "/",
  image: SITE + "/og.jpg", email: "mcdwebs4135@gmail.com", telephone: "+972543644512",
  areaServed: { "@type": "Country", name: "Israel" }, knowsLanguage: ["he", "en"],
  founder: { "@type": "Person", name: "Michael" },
};
const tags = (path, m, locale, en, he) => `
    <link rel="canonical" href="${SITE}${path}" />
    <link rel="alternate" hreflang="en" href="${SITE}${en}" />
    <link rel="alternate" hreflang="he" href="${SITE}${he}" />
    <link rel="alternate" hreflang="x-default" href="${SITE}${en}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="MCD Webs" />
    <meta property="og:locale" content="${locale}" />
    <meta property="og:url" content="${SITE}${path}" />
    <meta property="og:title" content="${esc(m.title)}" />
    <meta property="og:description" content="${esc(m.description)}" />
    <meta property="og:image" content="${SITE}/og.jpg" />
    <meta name="twitter:card" content="summary_large_image" />`;
const paths = [];
const write = (path, html) => {
  const dir = "dist" + path;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir.replace(/\/$/, "") + "/index.html", html);
  paths.push(path);
};

// Every screen, in both languages, rendered to HTML
const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
try {
  const { render, T } = await vite.ssrLoadModule("/src/entry-server.tsx");
  const shell = fs.readFileSync("dist/index.html", "utf8");
  // Visitors still get the app's own first paint; crawlers without JS get the content.
  const guard = `<script>document.documentElement.classList.add("js");setTimeout(function(){document.documentElement.classList.remove("js")},6000)</script>
    <style>.js #root[data-prerender]{visibility:hidden}</style>`;
  for (const tab of Object.keys(T.en.meta)) {
    const page = tab === "home" ? "" : `/${tab}`;
    const en = page || "/", he = `/he${page}`;
    for (const [lang, path] of [["en", en], ["he", he]]) {
      const m = T[lang].meta[tab];
      const body = render(path);
      const html = shell
        .replace('<html lang="en">', `<html lang="${lang}" dir="${lang === "he" ? "rtl" : "ltr"}">`)
        .replace(/<title>.*?<\/title>/, () => `<title>${esc(m.title)}</title>`)
        .replace(/<meta name="description" content=".*?" \/>/, () => `<meta name="description" content="${esc(m.description)}" />`)
        .replace("</head>", () => `${tags(path, m, lang === "he" ? "he_IL" : "en_US", en, he)}\n    ${ld(business)}\n    ${guard}\n  </head>`)
        .replace('<div id="root"></div>', () => `<div id="root" data-prerender>${body}</div>`);
      write(path, html);
    }
  }
} finally {
  await vite.close();
}

const day = new Date().toISOString().slice(0, 10);
fs.writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${day}</lastmod></url>`).join("\n")}
</urlset>
`);
fs.writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`seo: ${paths.length} pages, sitemap.xml, robots.txt`);
