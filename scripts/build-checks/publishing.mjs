import { readFile } from "node:fs/promises";
import path from "node:path";
import { profile } from "../../src/data/profile.ts";

function pngDimensions(contents) {
  const signature = "89504e470d0a1a0a";
  if (contents.length < 24 || contents.subarray(0, 8).toString("hex") !== signature) {
    return undefined;
  }
  return { width: contents.readUInt32BE(16), height: contents.readUInt32BE(20) };
}

export async function validateBrandAssets(outputDirectory, routeSocialImages, errors) {
  for (const [filename, expectedWidth, expectedHeight, maximumBytes] of [
    ["favicon.png", 64, 64, 32 * 1024],
    ["apple-touch-icon.png", 180, 180, 64 * 1024],
    ...Array.from(new Set(routeSocialImages.values()), (url) => [
      new URL(url, profile.siteUrl).pathname.slice(1),
      1200,
      630,
      300 * 1024,
    ]),
  ]) {
    const assetPath = path.join(outputDirectory, filename);
    const contents = await readFile(assetPath).catch(() => undefined);
    if (!contents) {
      errors.push(`dist/${filename}: required brand asset is missing`);
      continue;
    }
    const dimensions = pngDimensions(contents);
    if (dimensions?.width !== expectedWidth || dimensions?.height !== expectedHeight) {
      errors.push(`dist/${filename}: expected ${expectedWidth}x${expectedHeight} PNG`);
    }
    if (contents.length > maximumBytes) {
      errors.push(`dist/${filename}: exceeds the ${Math.round(maximumBytes / 1024)} KiB budget`);
    }
  }
}

export async function validateIndexing(
  { outputDirectory, allFiles, expectedRoutes, siteUrl, previewMode },
  errors,
) {
  const robots = await readFile(path.join(outputDirectory, "robots.txt"), "utf8").catch(() => "");
  if (!robots.includes("User-agent: *")) {
    errors.push("dist/robots.txt: user-agent policy is missing");
  }

  if (previewMode) {
    if (
      !robots.includes("Disallow: /") ||
      robots.includes("Allow: /") ||
      robots.includes("Sitemap:")
    ) {
      errors.push("dist/robots.txt: preview crawler policy is not fully restrictive");
    }
    if (allFiles.some((file) => path.basename(file).startsWith("sitemap"))) {
      errors.push("dist: sitemap generated for a noindex preview");
    }
  } else if (!robots.includes("Allow: /")) {
    errors.push("dist/robots.txt: expected public crawler policy is missing");
  } else if (siteUrl) {
    const expectedSitemapUrl = new URL("sitemap-index.xml", siteUrl).href;
    if (!robots.includes(`Sitemap: ${expectedSitemapUrl}`)) {
      errors.push(`dist/robots.txt: missing ${expectedSitemapUrl}`);
    }

    const sitemapIndex = await readFile(
      path.join(outputDirectory, "sitemap-index.xml"),
      "utf8",
    ).catch(() => "");
    const sitemap = await readFile(path.join(outputDirectory, "sitemap-0.xml"), "utf8").catch(
      () => "",
    );
    if (!sitemapIndex.includes(new URL("sitemap-0.xml", siteUrl).href)) {
      errors.push("dist/sitemap-index.xml: sitemap child is missing");
    }
    for (const route of expectedRoutes.filter((candidate) => candidate !== "/404.html")) {
      const expectedUrl = new URL(route, siteUrl).href;
      if (!sitemap.includes(`<loc>${expectedUrl}</loc>`)) {
        errors.push(`dist/sitemap-0.xml: missing ${expectedUrl}`);
      }
    }
    if (sitemap.includes("/404")) {
      errors.push("dist/sitemap-0.xml: 404 page must be excluded");
    }
  } else {
    if (robots.includes("Sitemap:")) {
      errors.push("dist/robots.txt: sitemap advertised without SITE_URL");
    }
    if (allFiles.some((file) => path.basename(file).startsWith("sitemap"))) {
      errors.push("dist: sitemap generated without SITE_URL");
    }
  }
}
