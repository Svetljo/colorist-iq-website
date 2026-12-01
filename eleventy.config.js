import fs from "node:fs";
import path from "node:path";

const OUTPUT_DIR = "_site";
const DEFAULT_LOCALE = "bg";

// Prefix a site path with the locale, e.g. ("/privacy", "en") -> "/en/privacy".
// The default locale (Bulgarian) lives at the site root.
function localeUrl(urlPath, lang) {
  if (lang === DEFAULT_LOCALE) return urlPath;
  return `/${lang}${urlPath === "/" ? "/" : urlPath}`;
}

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy("*.{png,ico}");
  eleventyConfig.addPassthroughCopy("site.webmanifest");

  eleventyConfig.addFilter("localeUrl", localeUrl);

  // Vercel serves /privacy from privacy.html (cleanUrls). Mirror that in the dev server.
  eleventyConfig.setServerOptions({
    middleware: [
      (req, res, next) => {
        const [pathname, query] = req.url.split("?");
        if (!path.extname(pathname) && !pathname.endsWith("/")) {
          const file = path.join(OUTPUT_DIR, `${pathname}.html`);
          if (fs.existsSync(file)) req.url = `${pathname}.html${query ? `?${query}` : ""}`;
        }
        next();
      },
    ],
  });

  return {
    dir: { input: "src", output: OUTPUT_DIR },
    htmlTemplateEngine: "njk",
  };
}
